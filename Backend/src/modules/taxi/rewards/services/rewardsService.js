import mongoose from 'mongoose';
import { ApiError } from '../../../../utils/ApiError.js';
import { RIDE_STATUS } from '../../constants/index.js';
import { Ride } from '../../user/models/Ride.js';
import { User } from '../../user/models/User.js';
import { UserWallet } from '../../user/models/UserWallet.js';
import { sendPushNotificationToEntities } from '../../services/pushNotificationService.js';
import { emitToAdmins } from '../../services/dispatchService.js';
import { applyDriverWalletAdjustment } from '../../driver/services/walletService.js';
import { WalletTransaction } from '../../driver/models/WalletTransaction.js';
import { RewardSetting } from '../models/RewardSetting.js';
import { RewardLevel } from '../models/RewardLevel.js';
import { RewardClaim } from '../models/RewardClaim.js';

const BRAND_NAME = 'Ferrido';

const round2 = (value) => Math.round((Number(value) || 0) * 100) / 100;
const clamp = (min, max, value) => Math.min(Math.max(value, min), max);
const toNumber = (value) => Number(value) || 0;
const normalizeAudience = (value) => (String(value || 'user').trim().toLowerCase() === 'driver' ? 'driver' : 'user');

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export const getRewardSetting = async () => {
  let setting = await RewardSetting.findOne({ scope: 'default' });
  if (!setting) {
    setting = await RewardSetting.create({ scope: 'default' });
  }
  return setting;
};

export const serializeRewardSetting = (setting) => ({
  cashbackEnabled: Boolean(setting?.cashbackEnabled),
  cashbackPercent: toNumber(setting?.cashbackPercent),
  maxCashbackPerRide: toNumber(setting?.maxCashbackPerRide),
  minFareForCashback: toNumber(setting?.minFareForCashback),
  rewardsEnabled: setting?.rewardsEnabled !== false,
});

export const updateRewardSetting = async (payload = {}) => {
  const setting = await getRewardSetting();
  if (payload.cashbackEnabled !== undefined) setting.cashbackEnabled = Boolean(payload.cashbackEnabled);
  if (payload.cashbackPercent !== undefined) setting.cashbackPercent = clamp(0, 100, toNumber(payload.cashbackPercent));
  if (payload.maxCashbackPerRide !== undefined) setting.maxCashbackPerRide = Math.max(0, toNumber(payload.maxCashbackPerRide));
  if (payload.minFareForCashback !== undefined) setting.minFareForCashback = Math.max(0, toNumber(payload.minFareForCashback));
  if (payload.rewardsEnabled !== undefined) setting.rewardsEnabled = Boolean(payload.rewardsEnabled);
  await setting.save();
  return serializeRewardSetting(setting);
};

/* ------------------------------------------------------------------ */
/* Levels (admin CRUD)                                                 */
/* ------------------------------------------------------------------ */

const buildLevelPayload = (payload = {}, { partial = false } = {}) => {
  const out = {};
  const audience = payload.audience !== undefined ? normalizeAudience(payload.audience) : undefined;

  if (payload.title !== undefined) out.title = String(payload.title || '').trim();
  if (payload.description !== undefined) out.description = String(payload.description || '').trim();
  if (payload.rideCount !== undefined) out.rideCount = Math.max(1, Math.round(toNumber(payload.rideCount)));
  if (payload.image !== undefined) out.image = String(payload.image || '').trim();
  if (audience !== undefined) out.audience = audience;
  if (payload.active !== undefined) out.active = Boolean(payload.active);
  if (payload.sortOrder !== undefined) out.sortOrder = Math.round(toNumber(payload.sortOrder));
  if (payload.expiresAt !== undefined) {
    out.expiresAt = payload.expiresAt ? new Date(payload.expiresAt) : null;
  }

  if (payload.rewardType !== undefined || payload.walletAmount !== undefined) {
    const rewardType = payload.rewardType !== undefined
      ? (String(payload.rewardType).trim().toLowerCase() === 'coupon' ? 'coupon' : 'gift')
      : undefined;
    let walletAmount = payload.walletAmount !== undefined ? Math.max(0, toNumber(payload.walletAmount)) : undefined;
    if (rewardType === 'gift') {
      walletAmount = 0;
    }
    if (rewardType !== undefined) out.rewardType = rewardType;
    if (walletAmount !== undefined) out.walletAmount = walletAmount;
  }

  if (!partial) {
    if (!out.title) throw new ApiError(400, 'Reward title is required');
    if (!out.rideCount) throw new ApiError(400, 'Rides needed must be at least 1');
    if (out.audience === undefined) out.audience = 'user';
    if (out.rewardType === undefined) out.rewardType = 'gift';
  }
  return out;
};

const serializeAdminLevel = (level) => ({
  id: String(level._id),
  title: level.title || '',
  description: level.description || '',
  rideCount: toNumber(level.rideCount),
  image: level.image || '',
  rewardType: level.rewardType || 'gift',
  walletAmount: toNumber(level.walletAmount),
  audience: level.audience || 'user',
  active: level.active !== false,
  sortOrder: toNumber(level.sortOrder),
  expiresAt: level.expiresAt || null,
  createdAt: level.createdAt || null,
  updatedAt: level.updatedAt || null,
});

export const listRewardLevels = async ({ audience } = {}) => {
  const query = {};
  if (audience) query.audience = normalizeAudience(audience);
  const levels = await RewardLevel.find(query).sort({ audience: 1, rideCount: 1, sortOrder: 1 }).lean();
  return levels.map(serializeAdminLevel);
};

export const createRewardLevel = async (payload = {}) => {
  const level = await RewardLevel.create(buildLevelPayload(payload));
  return serializeAdminLevel(level.toObject());
};

export const updateRewardLevel = async (id, payload = {}) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Reward not found');
  const update = buildLevelPayload(payload, { partial: true });
  const level = await RewardLevel.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true });
  if (!level) throw new ApiError(404, 'Reward not found');
  return serializeAdminLevel(level.toObject());
};

export const deleteRewardLevel = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Reward not found');
  const level = await RewardLevel.findByIdAndDelete(id);
  if (!level) throw new ApiError(404, 'Reward not found');
  return { id: String(id) };
};

/* ------------------------------------------------------------------ */
/* Completed-rides counting                                            */
/* ------------------------------------------------------------------ */

export const countCompletedRides = async (ownerId, audience) => {
  if (normalizeAudience(audience) === 'driver') {
    return Ride.countDocuments({
      driverId: ownerId,
      status: RIDE_STATUS.COMPLETED,
      serviceType: { $in: ['ride', 'intercity', 'parcel'] },
    });
  }
  return Ride.countDocuments({
    userId: ownerId,
    status: RIDE_STATUS.COMPLETED,
    serviceType: { $in: ['ride', 'intercity'] },
  });
};

/* ------------------------------------------------------------------ */
/* Rider cashback balance (ring-fenced)                                */
/* ------------------------------------------------------------------ */

const getLockedCashback = async (userId) => {
  const wallet = await UserWallet.findOne({ userId }).select('balance cashbackBalance').lean();
  if (!wallet) return 0;
  return clamp(0, Math.max(0, toNumber(wallet.balance)), toNumber(wallet.cashbackBalance));
};

/* ------------------------------------------------------------------ */
/* Rewards view                                                        */
/* ------------------------------------------------------------------ */

const buildNextReward = (level, completedRides) => ({
  id: String(level._id),
  title: level.title || '',
  image: level.image || '',
  rewardType: level.rewardType || 'gift',
  walletAmount: toNumber(level.walletAmount),
  expiresAt: level.expiresAt || null,
  ridesRemaining: Math.max(0, toNumber(level.rideCount) - completedRides),
});

export const getUserRewards = async (ownerId, audienceInput) => {
  const audience = normalizeAudience(audienceInput);
  const setting = await getRewardSetting();
  const now = new Date();

  const levels = await RewardLevel.find({ audience, active: true })
    .sort({ rideCount: 1, sortOrder: 1 })
    .lean();

  const completedRides = await countCompletedRides(ownerId, audience);

  const claims = await RewardClaim.find({ userId: ownerId, audience }).lean();
  const claimByReward = new Map(claims.map((c) => [String(c.rewardId), c]));

  const totalLevels = levels.length;
  let reachedLevels = 0;
  let firstLockedAssigned = false;

  const serializedLevels = levels.map((level, index) => {
    const rideCount = toNumber(level.rideCount);
    const unlocked = completedRides >= rideCount;
    if (unlocked) reachedLevels += 1;
    const expired = Boolean(level.expiresAt && new Date(level.expiresAt).getTime() <= now.getTime());
    const claim = claimByReward.get(String(level._id)) || null;

    let status;
    if (claim) {
      status = claim.status === 'pending' ? 'claim_pending' : claim.status;
    } else if (unlocked && !expired) {
      status = 'unlocked';
    } else if (!unlocked && !firstLockedAssigned) {
      status = 'in_progress';
      firstLockedAssigned = true;
    } else {
      status = 'locked';
    }

    return {
      id: String(level._id),
      title: level.title || '',
      description: level.description || '',
      image: level.image || '',
      rewardType: level.rewardType || 'gift',
      walletAmount: toNumber(level.walletAmount),
      audience: level.audience || 'user',
      active: level.active !== false,
      sortOrder: toNumber(level.sortOrder),
      expiresAt: level.expiresAt || null,
      expired,
      rideCount,
      level: index + 1,
      unlocked,
      progressRides: Math.min(completedRides, rideCount),
      status,
      claim: claim
        ? {
            id: String(claim._id),
            status: claim.status,
            adminNote: claim.adminNote || '',
            createdAt: claim.createdAt || null,
          }
        : null,
    };
  });

  // Next reward = first level not yet unlocked (and not expired).
  const nextLevel = levels.find((level, index) => !serializedLevels[index].unlocked && !serializedLevels[index].expired) || null;
  const hasNext = Boolean(nextLevel);

  // Progress fraction towards the next milestone.
  let partialToNext = 0;
  if (hasNext) {
    const prevCount = reachedLevels > 0 ? toNumber(levels[reachedLevels - 1].rideCount) : 0;
    const range = toNumber(nextLevel.rideCount) - prevCount;
    partialToNext = range > 0 ? clamp(0, 1, (completedRides - prevCount) / range) : 0;
  }
  const progressPercent = totalLevels > 0
    ? Math.round(((reachedLevels + partialToNext) / totalLevels) * 100)
    : 0;
  const currentLevel = Math.min(totalLevels, reachedLevels + (hasNext ? 1 : 0));

  const cashbackBalance = audience === 'user' ? round2(await getLockedCashback(ownerId)) : 0;

  return {
    enabled: setting.rewardsEnabled !== false,
    completedRides,
    totalLevels,
    currentLevel,
    progressPercent,
    nextReward: hasNext ? buildNextReward(nextLevel, completedRides) : null,
    cashback: {
      enabled: audience === 'user' ? Boolean(setting.cashbackEnabled) : false,
      percent: audience === 'user' ? toNumber(setting.cashbackPercent) : 0,
      maxPerRide: audience === 'user' ? toNumber(setting.maxCashbackPerRide) : 0,
      balance: cashbackBalance,
    },
    levels: serializedLevels,
  };
};

/* ------------------------------------------------------------------ */
/* Claiming a reward                                                   */
/* ------------------------------------------------------------------ */

export const claimReward = async ({ ownerId, audience: audienceInput, rewardId, address = '', size = '' }) => {
  const audience = normalizeAudience(audienceInput);
  if (!mongoose.isValidObjectId(rewardId)) {
    throw new ApiError(404, 'Reward not found');
  }

  const level = await RewardLevel.findOne({ _id: rewardId, audience, active: true }).lean();
  if (!level) {
    throw new ApiError(404, 'Reward not found');
  }
  if (level.expiresAt && new Date(level.expiresAt).getTime() <= Date.now()) {
    throw new ApiError(400, 'This reward has expired');
  }

  const completedRides = await countCompletedRides(ownerId, audience);
  const rideCount = toNumber(level.rideCount);
  if (completedRides < rideCount) {
    const remaining = rideCount - completedRides;
    throw new ApiError(400, `Complete ${remaining} more ride(s) to claim this reward`);
  }

  const rewardType = level.rewardType || 'gift';
  const walletAmount = rewardType === 'coupon' ? toNumber(level.walletAmount) : 0;

  try {
    const claim = await RewardClaim.create({
      userId: ownerId,
      audience,
      rewardId: level._id,
      rewardTitle: level.title || '',
      rewardImage: level.image || '',
      rewardType,
      walletAmount,
      rideCount,
      completedRidesAtClaim: completedRides,
      status: 'pending',
      address: String(address || '').trim(),
      size: String(size || '').trim(),
    });

    // Tell the admin panel a reward was just claimed, with who claimed it and
    // what, so it surfaces a live notification (and the Reward Claims page
    // refreshes). Best effort: a lookup or socket hiccup must never fail the
    // claim the driver/rider just made.
    try {
      let owner = null;
      if (audience === 'driver') {
        const { Driver } = await import('../../driver/models/Driver.js');
        owner = await Driver.findById(ownerId).select('name phone').lean();
      } else {
        owner = await User.findById(ownerId).select('name phone').lean();
      }
      emitToAdmins('reward:claim:new', {
        claimId: String(claim._id),
        audience,
        ownerId: String(ownerId),
        name: owner?.name || '',
        phone: owner?.phone || '',
        rewardId: String(level._id),
        rewardTitle: level.title || '',
        rewardType,
        walletAmount,
        rideCount,
        createdAt: new Date().toISOString(),
      });
    } catch (notifyError) {
      console.error('[rewards] admin claim notification failed:', notifyError?.message || notifyError);
    }

    return { id: String(claim._id), status: claim.status };
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(409, 'You have already claimed this reward');
    }
    throw error;
  }
};

/* ------------------------------------------------------------------ */
/* Admin claim workflow + coupon payout                                */
/* ------------------------------------------------------------------ */

const creditCouponToWallet = async ({ userId, amount, claimId, title }) => {
  const normalizedAmount = Math.max(0, round2(amount));
  if (!userId || normalizedAmount <= 0) return;

  const referenceKey = `reward-claim:${String(claimId)}`;
  await UserWallet.updateOne(
    { userId },
    { $setOnInsert: { userId, balance: 0, refundWallet: 0, cashbackBalance: 0, transactions: [] } },
    { upsert: true },
  );

  const existing = await UserWallet.findOne({ userId, 'transactions.referenceKey': referenceKey }).select('_id').lean();
  if (existing) return;

  await UserWallet.updateOne(
    { userId },
    {
      $inc: { balance: normalizedAmount },
      $push: {
        transactions: {
          $each: [
            {
              kind: 'credit',
              amount: normalizedAmount,
              title: String(title || 'Reward coupon').trim(),
              provider: 'reward_claim',
              referenceKey,
            },
          ],
          $slice: -50,
        },
      },
    },
  );
};

const creditCouponToDriverWallet = async ({ driverId, amount, claimId, title }) => {
  const referenceKey = `reward-claim:${String(claimId)}`;
  const existing = await WalletTransaction.findOne({ driverId, 'metadata.referenceKey': referenceKey }).select('_id').lean();
  if (existing) return;

  await applyDriverWalletAdjustment({
    driverId,
    amount: round2(amount),
    type: 'adjustment',
    description: title,
    metadata: { referenceKey, source: 'reward_claim' },
  });
};

export const listRewardClaims = async ({ audience, status, page = 1, limit = 50 } = {}) => {
  const query = {};
  if (audience) query.audience = normalizeAudience(audience);
  if (status) query.status = String(status).trim().toLowerCase();

  const safeLimit = Math.min(200, Math.max(1, Math.round(toNumber(limit) || 50)));
  const safePage = Math.max(1, Math.round(toNumber(page) || 1));

  const [claims, total] = await Promise.all([
    RewardClaim.find(query).sort({ createdAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit).lean(),
    RewardClaim.countDocuments(query),
  ]);

  const userIds = claims.filter((c) => c.audience === 'user').map((c) => c.userId);
  const driverIds = claims.filter((c) => c.audience === 'driver').map((c) => c.userId);
  const { Driver } = await import('../../driver/models/Driver.js');
  const [users, drivers] = await Promise.all([
    userIds.length ? User.find({ _id: { $in: userIds } }).select('name phone').lean() : [],
    driverIds.length ? Driver.find({ _id: { $in: driverIds } }).select('name phone').lean() : [],
  ]);
  const ownerMap = new Map([
    ...users.map((u) => [String(u._id), u]),
    ...drivers.map((d) => [String(d._id), d]),
  ]);

  return {
    total,
    page: safePage,
    limit: safeLimit,
    results: claims.map((claim) => {
      const owner = ownerMap.get(String(claim.userId)) || {};
      return {
        id: String(claim._id),
        audience: claim.audience,
        ownerId: String(claim.userId),
        ownerName: owner.name || '',
        ownerPhone: owner.phone || '',
        rewardId: String(claim.rewardId),
        rewardTitle: claim.rewardTitle || '',
        rewardImage: claim.rewardImage || '',
        rewardType: claim.rewardType || 'gift',
        walletAmount: toNumber(claim.walletAmount),
        rideCount: toNumber(claim.rideCount),
        completedRidesAtClaim: toNumber(claim.completedRidesAtClaim),
        status: claim.status,
        adminNote: claim.adminNote || '',
        address: claim.address || '',
        size: claim.size || '',
        processedAt: claim.processedAt || null,
        createdAt: claim.createdAt || null,
      };
    }),
  };
};

export const updateRewardClaim = async (claimId, { status, adminNote } = {}) => {
  if (!mongoose.isValidObjectId(claimId)) throw new ApiError(404, 'Claim not found');
  const normalizedStatus = String(status || '').trim().toLowerCase();
  if (!['approved', 'delivered', 'rejected'].includes(normalizedStatus)) {
    throw new ApiError(400, 'Status must be approved, delivered or rejected');
  }

  const claim = await RewardClaim.findById(claimId);
  if (!claim) throw new ApiError(404, 'Claim not found');

  // Guard rails: a rejected claim is frozen; a delivered claim can't change.
  if (claim.status === 'rejected') {
    throw new ApiError(400, 'This claim was rejected and can no longer change');
  }
  if (claim.status === 'delivered') {
    throw new ApiError(400, 'This claim was already delivered');
  }

  const wasPending = claim.status === 'pending';

  // Coupon reward (rider only) credits the wallet once, on the first
  // non-reject transition out of pending.
  if (
    wasPending &&
    normalizedStatus !== 'rejected' &&
    claim.audience === 'user' &&
    claim.rewardType === 'coupon' &&
    toNumber(claim.walletAmount) > 0
  ) {
    await creditCouponToWallet({
      userId: claim.userId,
      amount: toNumber(claim.walletAmount),
      claimId: claim._id,
      title: `Reward coupon: ${claim.rewardTitle || 'Wallet credit'}`,
    });
  }

  // Same for a driver. The claim is moved out of pending first, by one update,
  // so two approvals arriving together cannot both pay.
  if (
    wasPending &&
    normalizedStatus !== 'rejected' &&
    claim.audience === 'driver' &&
    claim.rewardType === 'coupon' &&
    toNumber(claim.walletAmount) > 0
  ) {
    const taken = await RewardClaim.updateOne({ _id: claim._id, status: 'pending' }, { $set: { status: normalizedStatus } });
    if (!taken.modifiedCount) throw new ApiError(409, 'This claim was just updated. Refresh and check again.');
    try {
      await creditCouponToDriverWallet({
        driverId: claim.userId,
        amount: claim.walletAmount,
        claimId: claim._id,
        title: `Reward coupon: ${claim.rewardTitle || 'Wallet credit'}`,
      });
    } catch (error) {
      await RewardClaim.updateOne({ _id: claim._id }, { $set: { status: 'pending' } });
      throw error;
    }
  }

  claim.status = normalizedStatus;
  if (adminNote !== undefined) claim.adminNote = String(adminNote || '').trim();
  claim.processedAt = new Date();
  await claim.save();

  return {
    id: String(claim._id),
    status: claim.status,
    adminNote: claim.adminNote || '',
    processedAt: claim.processedAt,
  };
};

/* ------------------------------------------------------------------ */
/* Per-ride cashback (rider only)                                      */
/* ------------------------------------------------------------------ */

const creditCashback = async ({ userId, amount, referenceKey }) => {
  const normalizedAmount = Math.max(0, round2(amount));
  const key = String(referenceKey || '').trim();
  if (!userId || normalizedAmount <= 0 || !key) return 'skipped';

  await UserWallet.updateOne(
    { userId },
    { $setOnInsert: { userId, balance: 0, refundWallet: 0, cashbackBalance: 0, transactions: [] } },
    { upsert: true },
  );

  const existing = await UserWallet.findOne({ userId, 'transactions.referenceKey': key }).select('_id').lean();
  if (existing) return 'existing';

  await UserWallet.updateOne(
    { userId },
    {
      $inc: { balance: normalizedAmount, cashbackBalance: normalizedAmount },
      $push: {
        transactions: {
          $each: [
            {
              kind: 'credit',
              amount: normalizedAmount,
              title: 'Ride cashback',
              provider: 'ride_cashback',
              referenceKey: key,
            },
          ],
          $slice: -50,
        },
      },
    },
  );
  return 'credited';
};

export const processRideCashback = async (ride) => {
  if (!ride?._id || !ride?.userId) return;
  if (String(ride.status) !== RIDE_STATUS.COMPLETED) return;
  // A ride paid by a subscription pass earns no cashback.
  if (ride.subscriptionUsage?.covered) return;

  const setting = await getRewardSetting();
  if (!setting.cashbackEnabled) return;

  const fare = toNumber(ride.fare);
  if (fare < toNumber(setting.minFareForCashback)) return;

  let amount = round2(fare * (toNumber(setting.cashbackPercent) / 100));
  const maxPerRide = toNumber(setting.maxCashbackPerRide);
  if (maxPerRide > 0) amount = Math.min(amount, maxPerRide);
  if (amount <= 0) return;

  const result = await creditCashback({
    userId: ride.userId,
    amount,
    referenceKey: `ride-cashback:${String(ride._id)}`,
  });

  if (result === 'credited') {
    await Ride.updateOne(
      { _id: ride._id },
      { $set: { cashbackEarned: { amount, percent: toNumber(setting.cashbackPercent), creditedAt: new Date() } } },
    );
    try {
      await sendPushNotificationToEntities({
        userIds: [ride.userId],
        title: 'Cashback added 🎉',
        body: `Rs ${amount} cashback is now in your ${BRAND_NAME} wallet.`,
        data: { type: 'wallet_cashback', amount: String(amount) },
      });
    } catch (error) {
      console.warn('[cashback] push failed for ride', String(ride._id), '-', error?.message);
    }
  }
};
