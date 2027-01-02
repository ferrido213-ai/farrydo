import mongoose from 'mongoose';
import { ApiError } from '../../../../utils/ApiError.js';
import { RIDE_STATUS } from '../../constants/index.js';
import { Ride } from '../../user/models/Ride.js';
import { Driver } from '../../driver/models/Driver.js';
import { WalletTransaction } from '../../driver/models/WalletTransaction.js';
import { applyDriverWalletAdjustment } from '../../driver/services/walletService.js';
import { toIstDayKey } from '../../driver/services/driverTodaySummaryService.js';
import { buildDriverTodaySummaryFromDocument } from '../../driver/services/driverTodaySummaryService.js';
import { sendPushNotificationToEntities } from '../../services/pushNotificationService.js';
import { DriverChallenge } from '../models/DriverChallenge.js';
import { DriverChallengeProgress } from '../models/DriverChallengeProgress.js';

const CLAIM_GRACE_DAYS = 30;
const toNumber = (value) => Number(value) || 0;
const round2 = (value) => Math.round((Number(value) || 0) * 100) / 100;

/* ------------------------------------------------------------------ */
/* IST date helpers                                                     */
/* ------------------------------------------------------------------ */

const todayKey = (now = new Date()) => toIstDayKey(now);

const addDaysToKey = (dateKey, days) => {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  const base = new Date(Date.UTC(y, m - 1, d));
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
};

const enumerateDays = (startKey, endKey) => {
  const days = [];
  if (!startKey || !endKey || startKey > endKey) return days;
  let cursor = startKey;
  // Guard against a runaway range.
  let safety = 0;
  while (cursor <= endKey && safety < 1000) {
    days.push(cursor);
    cursor = addDaysToKey(cursor, 1);
    safety += 1;
  }
  return days;
};

const istDayRangeUtc = (dateKey) => ({
  start: new Date(`${dateKey}T00:00:00.000+05:30`),
  end: new Date(`${dateKey}T23:59:59.999+05:30`),
});

/* ------------------------------------------------------------------ */
/* Driver activity (per IST day: active minutes + trips)                */
/* ------------------------------------------------------------------ */

// Returns Map<dateKey, { activeMinutes, trips }> across [startKey, endKey].
export const getDriverActivityDays = async (driver, startKey, endKey, { now = new Date() } = {}) => {
  const result = new Map();
  const days = enumerateDays(startKey, endKey);
  for (const key of days) result.set(key, { activeMinutes: 0, trips: 0 });

  // Active minutes from the driver's rolling daily activity log.
  const dailyActivity = Array.isArray(driver?.incentiveTracking?.dailyActivity)
    ? driver.incentiveTracking.dailyActivity
    : [];
  for (const entry of dailyActivity) {
    if (result.has(entry?.date)) {
      result.get(entry.date).activeMinutes = toNumber(entry.activeMinutes);
    }
  }

  // Any in-progress online session that hasn't been flushed into dailyActivity
  // yet (covers "today"). buildDriverTodaySummaryFromDocument merges it.
  const liveToday = buildDriverTodaySummaryFromDocument(driver, { now });
  const todayDateKey = todayKey(now);
  if (result.has(todayDateKey) && liveToday?.activeMinutes != null) {
    result.get(todayDateKey).activeMinutes = Math.max(
      result.get(todayDateKey).activeMinutes,
      toNumber(liveToday.activeMinutes),
    );
  }

  // Trips from completed rides, bucketed by completion IST day.
  if (days.length) {
    const rangeStart = istDayRangeUtc(days[0]).start;
    const rangeEnd = istDayRangeUtc(days[days.length - 1]).end;
    const rides = await Ride.find({
      driverId: driver._id,
      status: RIDE_STATUS.COMPLETED,
      completedAt: { $gte: rangeStart, $lte: rangeEnd },
    })
      .select('completedAt')
      .lean();
    for (const ride of rides) {
      if (!ride.completedAt) continue;
      const key = toIstDayKey(ride.completedAt);
      if (result.has(key)) result.get(key).trips += 1;
    }
  }

  return result;
};

const dayQualifies = (activity, challenge) =>
  toNumber(activity?.activeMinutes) >= toNumber(challenge.minActiveMinutes) &&
  toNumber(activity?.trips) >= toNumber(challenge.minTrips);

/* ------------------------------------------------------------------ */
/* Eligibility                                                          */
/* ------------------------------------------------------------------ */

const driverMatchesChallenge = (driver, challenge) => {
  const vehicleTypeIds = (challenge.vehicleTypeIds || []).map(String);
  if (vehicleTypeIds.length) {
    const driverVehicleIds = [
      driver.vehicleTypeId ? String(driver.vehicleTypeId) : null,
      ...((driver.vehicleTypeIds || []).map(String)),
    ].filter(Boolean);
    if (!driverVehicleIds.some((id) => vehicleTypeIds.includes(id))) return false;
  }
  const serviceLocationIds = (challenge.serviceLocationIds || []).map(String);
  if (serviceLocationIds.length) {
    const driverLocation = driver.service_location_id ? String(driver.service_location_id) : null;
    if (!driverLocation || !serviceLocationIds.includes(driverLocation)) return false;
  }
  return true;
};

const isWithinClaimWindow = (challenge, now = new Date()) => {
  const today = todayKey(now);
  const graceEnd = addDaysToKey(challenge.endDate, CLAIM_GRACE_DAYS);
  return today <= graceEnd;
};

/* ------------------------------------------------------------------ */
/* Progress rows                                                        */
/* ------------------------------------------------------------------ */

const ensureProgress = async (challengeId, driverId) => {
  let progress = await DriverChallengeProgress.findOne({ challengeId, driverId });
  if (!progress) {
    try {
      progress = await DriverChallengeProgress.create({ challengeId, driverId });
    } catch (error) {
      if (error?.code === 11000) {
        progress = await DriverChallengeProgress.findOne({ challengeId, driverId });
      } else {
        throw error;
      }
    }
  }
  return progress;
};

// Recomputes qualified PAST days (today never auto-completes) and flips the row
// to 'completed' when the target is reached. Idempotent.
const evaluateProgress = async ({ challenge, driver, progress, now = new Date() }) => {
  if (['claimed', 'paid', 'rejected'].includes(progress.status)) {
    return progress;
  }

  const today = todayKey(now);
  const uptoKey = addDaysToKey(today, -1); // yesterday — past days only
  const windowEnd = challenge.endDate < uptoKey ? challenge.endDate : uptoKey;

  if (challenge.startDate && windowEnd && challenge.startDate <= windowEnd) {
    const activity = await getDriverActivityDays(driver, challenge.startDate, windowEnd, { now });
    const qualified = [];
    for (const [dateKey, value] of activity) {
      if (dayQualifies(value, challenge)) qualified.push(dateKey);
    }
    qualified.sort();
    progress.qualifiedDays = qualified;
    progress.qualifiedCount = qualified.length;

    if (progress.qualifiedCount >= toNumber(challenge.requiredDays) && progress.status === 'in_progress') {
      progress.status = 'completed';
      progress.completedAt = progress.completedAt || now;
    }
    await progress.save();
  }

  return progress;
};

/* ------------------------------------------------------------------ */
/* View builders                                                        */
/* ------------------------------------------------------------------ */

const buildChallengeView = async ({ challenge, driver, progress, withDays = false, now = new Date() }) => {
  const today = todayKey(now);
  const requiredDays = toNumber(challenge.requiredDays);
  const qualifiedCount = toNumber(progress?.qualifiedCount);
  const qualifiedSet = new Set(progress?.qualifiedDays || []);

  // Days left (inclusive of today) within the challenge window.
  const lastDay = challenge.endDate;
  let daysLeft = 0;
  if (today <= lastDay) {
    daysLeft = enumerateDays(today, lastDay).length;
  }
  const stillNeeded = Math.max(0, requiredDays - qualifiedCount);
  const reachable = stillNeeded <= daysLeft;

  // Live activity across the whole window (for the calendar + today card).
  const activity = await getDriverActivityDays(driver, challenge.startDate, challenge.endDate, { now });
  const todayActivity = activity.get(today) || null;

  const completesTonight =
    progress?.status === 'in_progress' &&
    today >= challenge.startDate &&
    today <= challenge.endDate &&
    todayActivity &&
    dayQualifies(todayActivity, challenge) &&
    qualifiedCount + 1 >= requiredDays &&
    !qualifiedSet.has(today);

  const view = {
    id: String(challenge._id),
    title: challenge.title || '',
    description: challenge.description || '',
    terms: Array.isArray(challenge.terms) ? challenge.terms : [],
    bannerImage: challenge.bannerImage || '',
    startDate: challenge.startDate || '',
    endDate: challenge.endDate || '',
    requiredDays,
    minActiveMinutes: toNumber(challenge.minActiveMinutes),
    minTrips: toNumber(challenge.minTrips),
    rewardLabel: challenge.rewardLabel || '',
    rewardAmount: toNumber(challenge.rewardAmount),
    autoPay: challenge.autoPay !== false,
    qualifiedCount,
    daysLeft,
    stillNeeded,
    reachable,
    status: progress?.status || 'in_progress',
    completesTonight: Boolean(completesTonight),
    claim: progress
      ? {
          status: progress.status,
          claimedAt: progress.claimedAt || null,
          paidAt: progress.paidAt || null,
          paidAmount: toNumber(progress.paidAmount),
          adminNote: progress.adminNote || '',
        }
      : null,
    today: todayActivity
      ? {
          dateKey: today,
          activeMinutes: toNumber(todayActivity.activeMinutes),
          trips: toNumber(todayActivity.trips),
          qualifies: dayQualifies(todayActivity, challenge),
        }
      : null,
  };

  if (withDays) {
    view.days = enumerateDays(challenge.startDate, challenge.endDate).map((dateKey) => {
      const value = activity.get(dateKey) || { activeMinutes: 0, trips: 0 };
      return {
        dateKey,
        activeMinutes: toNumber(value.activeMinutes),
        qualified: qualifiedSet.has(dateKey),
        isToday: dateKey === today,
        isFuture: dateKey > today,
      };
    });
  }

  return view;
};

/* ------------------------------------------------------------------ */
/* Driver-facing operations                                             */
/* ------------------------------------------------------------------ */

export const getDriverChallenges = async (driverId, { now = new Date() } = {}) => {
  const driver = await Driver.findById(driverId).lean();
  if (!driver) throw new ApiError(404, 'Driver not found');

  const today = todayKey(now);
  const graceStart = addDaysToKey(today, -CLAIM_GRACE_DAYS);

  // Eligible: active and not long past (recently ended still shows within grace).
  const challenges = await DriverChallenge.find({
    active: true,
    endDate: { $gte: graceStart },
  })
    .sort({ startDate: -1 })
    .lean();

  const views = [];
  for (const challenge of challenges) {
    if (!driverMatchesChallenge(driver, challenge)) continue;
    if (!challenge.startDate || !challenge.endDate) continue;
    // Hide challenges that have not started yet.
    if (challenge.startDate > today) continue;
    const progress = await ensureProgress(challenge._id, driver._id);
    await evaluateProgress({ challenge, driver, progress, now });
    views.push(await buildChallengeView({ challenge, driver, progress, now }));
  }
  return views;
};

export const getDriverChallengeDetail = async (driverId, challengeId, { now = new Date() } = {}) => {
  if (!mongoose.isValidObjectId(challengeId)) throw new ApiError(404, 'Challenge not found');
  const [driver, challenge] = await Promise.all([
    Driver.findById(driverId).lean(),
    DriverChallenge.findById(challengeId).lean(),
  ]);
  if (!driver) throw new ApiError(404, 'Driver not found');
  if (!challenge || !challenge.active) throw new ApiError(404, 'Challenge not found');
  if (!driverMatchesChallenge(driver, challenge)) throw new ApiError(403, 'This challenge is not available for you');

  const progress = await ensureProgress(challenge._id, driver._id);
  await evaluateProgress({ challenge, driver, progress, now });
  return buildChallengeView({ challenge, driver, progress, withDays: true, now });
};

// Atomic pay: only one of two concurrent taps can move completed → paid.
const payProgress = async ({ challenge, progress, driver }) => {
  const amount = round2(challenge.rewardAmount);
  const now = new Date();
  const claimed = await DriverChallengeProgress.findOneAndUpdate(
    { _id: progress._id, status: 'completed' },
    { $set: { status: 'paid', paidAt: now, claimedAt: now, paidAmount: amount } },
    { new: true },
  );
  if (!claimed) {
    // Lost the race or wrong state — return the current row.
    return DriverChallengeProgress.findById(progress._id);
  }

  if (amount > 0) {
    const referenceKey = `driver-challenge:${String(challenge._id)}:${String(driver._id)}`;
    try {
      const existing = await WalletTransaction.findOne({
        driverId: driver._id,
        'metadata.referenceKey': referenceKey,
      }).select('_id').lean();
      if (!existing) {
        await applyDriverWalletAdjustment({
          driverId: driver._id,
          amount,
          type: 'adjustment',
          description: challenge.rewardLabel || challenge.title || 'Challenge reward',
          metadata: { referenceKey, source: 'driver_challenge', challengeId: String(challenge._id) },
        });
      }
    } catch (error) {
      // Roll back the pay flag so it can be retried.
      await DriverChallengeProgress.updateOne(
        { _id: progress._id },
        { $set: { status: 'completed', paidAt: null, paidAmount: 0 } },
      );
      throw new ApiError(500, 'Could not credit the reward to your wallet. Please try again.');
    }
  }

  try {
    await sendPushNotificationToEntities({
      driverIds: [driver._id],
      title: 'Reward paid 🎉',
      body: amount > 0
        ? `₹${amount} has been added to your wallet for completing ${challenge.rewardLabel || challenge.title || 'the challenge'}.`
        : `Your challenge reward is on its way.`,
      data: { type: 'driver_challenge', challengeId: String(challenge._id) },
    });
  } catch (error) {
    console.warn('[challenge] pay push failed', error?.message);
  }

  return claimed;
};

export const claimDriverChallenge = async (driverId, challengeId, { now = new Date() } = {}) => {
  if (!mongoose.isValidObjectId(challengeId)) throw new ApiError(404, 'Challenge not found');
  const [driver, challenge] = await Promise.all([
    Driver.findById(driverId).lean(),
    DriverChallenge.findById(challengeId).lean(),
  ]);
  if (!driver) throw new ApiError(404, 'Driver not found');
  if (!challenge) throw new ApiError(404, 'Challenge not found');
  if (!driverMatchesChallenge(driver, challenge)) throw new ApiError(403, 'This challenge is not available for you');
  if (!isWithinClaimWindow(challenge, now)) throw new ApiError(400, 'The claim window for this challenge has closed');

  let progress = await ensureProgress(challenge._id, driver._id);
  progress = await evaluateProgress({ challenge, driver, progress, now });

  if (!['completed', 'claimed', 'paid'].includes(progress.status)) {
    throw new ApiError(400, 'You have not completed this challenge yet');
  }

  if (progress.status === 'completed') {
    if (challenge.autoPay !== false) {
      progress = await payProgress({ challenge, progress, driver });
    } else {
      progress.status = 'claimed';
      progress.claimedAt = progress.claimedAt || now;
      await progress.save();
    }
  }

  return buildChallengeView({ challenge, driver, progress: await DriverChallengeProgress.findById(progress._id), withDays: true, now });
};

/* ------------------------------------------------------------------ */
/* Nightly sweep                                                        */
/* ------------------------------------------------------------------ */

export const runChallengeSweep = async ({ now = new Date() } = {}) => {
  const today = todayKey(now);
  const graceStart = addDaysToKey(today, -CLAIM_GRACE_DAYS);
  const challenges = await DriverChallenge.find({ active: true, endDate: { $gte: graceStart } }).lean();

  let evaluated = 0;
  for (const challenge of challenges) {
    const progressRows = await DriverChallengeProgress.find({
      challengeId: challenge._id,
      status: 'in_progress',
    });
    for (const progress of progressRows) {
      const driver = await Driver.findById(progress.driverId).lean();
      if (!driver) continue;
      await evaluateProgress({ challenge, driver, progress, now });
      evaluated += 1;
    }
    await DriverChallenge.updateOne(
      { _id: challenge._id },
      { $set: { evaluatedThrough: addDaysToKey(today, -1) } },
    );
  }
  return { evaluated, challenges: challenges.length };
};

let challengeSweepTimer = null;

export const startDriverChallengeLoop = () => {
  if (challengeSweepTimer) return;
  // Run once shortly after boot, then every 6 hours. Each run judges past days,
  // so a day is confirmed the first run after it ends (IST midnight).
  const SIX_HOURS = 6 * 60 * 60 * 1000;
  const run = () => {
    runChallengeSweep().catch((error) => console.warn('[challenge] sweep failed:', error?.message));
  };
  setTimeout(run, 60 * 1000);
  challengeSweepTimer = setInterval(run, SIX_HOURS);
  if (typeof challengeSweepTimer.unref === 'function') challengeSweepTimer.unref();
};

/* ------------------------------------------------------------------ */
/* Admin operations                                                     */
/* ------------------------------------------------------------------ */

const serializeAdminChallenge = (challenge) => ({
  id: String(challenge._id),
  title: challenge.title || '',
  description: challenge.description || '',
  terms: Array.isArray(challenge.terms) ? challenge.terms : [],
  bannerImage: challenge.bannerImage || '',
  startDate: challenge.startDate || '',
  endDate: challenge.endDate || '',
  requiredDays: toNumber(challenge.requiredDays),
  minActiveMinutes: toNumber(challenge.minActiveMinutes),
  minTrips: toNumber(challenge.minTrips),
  vehicleTypeIds: (challenge.vehicleTypeIds || []).map(String),
  serviceLocationIds: (challenge.serviceLocationIds || []).map(String),
  rewardLabel: challenge.rewardLabel || '',
  rewardAmount: toNumber(challenge.rewardAmount),
  autoPay: challenge.autoPay !== false,
  active: challenge.active !== false,
  evaluatedThrough: challenge.evaluatedThrough || '',
  createdAt: challenge.createdAt || null,
  updatedAt: challenge.updatedAt || null,
});

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const buildChallengePayload = (payload = {}, { partial = false } = {}) => {
  const out = {};
  if (payload.title !== undefined) out.title = String(payload.title || '').trim();
  if (payload.description !== undefined) out.description = String(payload.description || '').trim();
  if (payload.terms !== undefined) {
    out.terms = Array.isArray(payload.terms)
      ? payload.terms.map((t) => String(t || '').trim()).filter(Boolean)
      : [];
  }
  if (payload.bannerImage !== undefined) out.bannerImage = String(payload.bannerImage || '').trim();
  if (payload.startDate !== undefined) {
    if (payload.startDate && !DATE_PATTERN.test(payload.startDate)) throw new ApiError(400, 'startDate must be YYYY-MM-DD');
    out.startDate = String(payload.startDate || '').trim();
  }
  if (payload.endDate !== undefined) {
    if (payload.endDate && !DATE_PATTERN.test(payload.endDate)) throw new ApiError(400, 'endDate must be YYYY-MM-DD');
    out.endDate = String(payload.endDate || '').trim();
  }
  if (payload.requiredDays !== undefined) out.requiredDays = Math.max(1, Math.round(toNumber(payload.requiredDays)));
  if (payload.minActiveMinutes !== undefined) out.minActiveMinutes = Math.max(0, Math.round(toNumber(payload.minActiveMinutes)));
  if (payload.minTrips !== undefined) out.minTrips = Math.max(0, Math.round(toNumber(payload.minTrips)));
  if (payload.vehicleTypeIds !== undefined) {
    out.vehicleTypeIds = (Array.isArray(payload.vehicleTypeIds) ? payload.vehicleTypeIds : [])
      .filter((id) => mongoose.isValidObjectId(id));
  }
  if (payload.serviceLocationIds !== undefined) {
    out.serviceLocationIds = (Array.isArray(payload.serviceLocationIds) ? payload.serviceLocationIds : [])
      .filter((id) => mongoose.isValidObjectId(id));
  }
  if (payload.rewardLabel !== undefined) out.rewardLabel = String(payload.rewardLabel || '').trim();
  if (payload.rewardAmount !== undefined) out.rewardAmount = Math.max(0, toNumber(payload.rewardAmount));
  if (payload.autoPay !== undefined) out.autoPay = Boolean(payload.autoPay);
  if (payload.active !== undefined) out.active = Boolean(payload.active);

  if (!partial) {
    if (!out.requiredDays) throw new ApiError(400, 'requiredDays must be at least 1');
    if (!out.startDate || !out.endDate) throw new ApiError(400, 'startDate and endDate are required');
    if (out.startDate > out.endDate) throw new ApiError(400, 'startDate must be on or before endDate');
  }
  return out;
};

export const listDriverChallengesAdmin = async () => {
  const challenges = await DriverChallenge.find({}).sort({ createdAt: -1 }).lean();
  return challenges.map(serializeAdminChallenge);
};

export const createDriverChallengeAdmin = async (payload = {}) => {
  const challenge = await DriverChallenge.create(buildChallengePayload(payload));
  return serializeAdminChallenge(challenge.toObject());
};

export const updateDriverChallengeAdmin = async (id, payload = {}) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Challenge not found');
  const challenge = await DriverChallenge.findByIdAndUpdate(id, { $set: buildChallengePayload(payload, { partial: true }) }, { new: true, runValidators: true });
  if (!challenge) throw new ApiError(404, 'Challenge not found');
  return serializeAdminChallenge(challenge.toObject());
};

export const deleteDriverChallengeAdmin = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Challenge not found');
  const challenge = await DriverChallenge.findByIdAndDelete(id);
  if (!challenge) throw new ApiError(404, 'Challenge not found');
  await DriverChallengeProgress.deleteMany({ challengeId: id });
  return { id: String(id) };
};

export const listChallengeProgressAdmin = async (challengeId) => {
  if (!mongoose.isValidObjectId(challengeId)) throw new ApiError(404, 'Challenge not found');
  const rows = await DriverChallengeProgress.find({ challengeId }).sort({ updatedAt: -1 }).lean();
  const driverIds = rows.map((r) => r.driverId);
  const drivers = driverIds.length ? await Driver.find({ _id: { $in: driverIds } }).select('name phone').lean() : [];
  const driverMap = new Map(drivers.map((d) => [String(d._id), d]));
  return rows.map((row) => {
    const driver = driverMap.get(String(row.driverId)) || {};
    return {
      id: String(row._id),
      driverId: String(row.driverId),
      driverName: driver.name || '',
      driverPhone: driver.phone || '',
      qualifiedDays: row.qualifiedDays || [],
      qualifiedCount: toNumber(row.qualifiedCount),
      status: row.status,
      completedAt: row.completedAt || null,
      claimedAt: row.claimedAt || null,
      paidAt: row.paidAt || null,
      paidAmount: toNumber(row.paidAmount),
      adminNote: row.adminNote || '',
    };
  });
};

// Admin approves a non-autoPay challenge (claimed → paid) or rejects.
export const updateChallengeProgressAdmin = async (challengeId, progressId, { status, adminNote } = {}) => {
  if (!mongoose.isValidObjectId(progressId)) throw new ApiError(404, 'Progress not found');
  const normalizedStatus = String(status || '').trim().toLowerCase();
  if (!['paid', 'rejected'].includes(normalizedStatus)) {
    throw new ApiError(400, 'Status must be paid or rejected');
  }
  const progress = await DriverChallengeProgress.findOne({ _id: progressId, challengeId });
  if (!progress) throw new ApiError(404, 'Progress not found');
  if (['paid', 'rejected'].includes(progress.status)) {
    throw new ApiError(400, `This progress is already ${progress.status}`);
  }

  if (normalizedStatus === 'rejected') {
    progress.status = 'rejected';
    if (adminNote !== undefined) progress.adminNote = String(adminNote || '').trim();
    await progress.save();
    return { id: String(progress._id), status: progress.status };
  }

  // paid
  const challenge = await DriverChallenge.findById(challengeId).lean();
  const driver = await Driver.findById(progress.driverId).lean();
  if (!challenge || !driver) throw new ApiError(404, 'Challenge or driver not found');
  // Move via a 'completed' state so payProgress can run its atomic transition.
  progress.status = 'completed';
  await progress.save();
  if (adminNote !== undefined) {
    await DriverChallengeProgress.updateOne({ _id: progress._id }, { $set: { adminNote: String(adminNote || '').trim() } });
  }
  const paid = await payProgress({ challenge, progress, driver });
  return { id: String(paid._id), status: paid.status, paidAmount: toNumber(paid.paidAmount) };
};
