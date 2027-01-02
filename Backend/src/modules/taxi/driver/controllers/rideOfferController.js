import { asyncHandler } from '../../../../utils/asyncHandler.js';
import { Ride } from '../../user/models/Ride.js';
import { Vehicle } from '../../admin/models/Vehicle.js';
import { Driver } from '../models/Driver.js';
import { RIDE_STATUS } from '../../constants/index.js';
import { resolveTransportDispatchConfig } from '../../services/transportSettingsService.js';
import { serializeTollCharges } from '../../services/rideService.js';
import { markDriverRejectedFromDispatch } from '../../services/dispatchService.js';

/**
 * Offers this driver was dispatched but has not answered yet.
 *
 * The socket is the primary delivery path, but the server marks a driver as
 * notified at dispatch time and never re-emits `rideRequest` on reconnect — so
 * an offer sent into a dead socket is otherwise lost for good. The driver app
 * polls this after reconnecting and whenever a `ride_request` push lands.
 *
 * The payload deliberately mirrors the socket `rideRequest` event field for
 * field, because the app parses both through the same `RideRequest.fromJson`.
 */

const ok = (res, data, extra = {}) => res.json({ success: true, data, ...extra });

const asIdSet = (values = []) => new Set((values || []).map((value) => String(value)));

/// Straight-line metres between two GeoJSON [lng, lat] pairs, or null when
/// either is missing/invalid. A local copy of the dispatch service's helper so
/// a replayed offer shows the same "x km away" pickup line as the live socket
/// one, without this controller depending on that large service module.
const distanceBetweenCoordsMeters = (from, to) => {
  if (!Array.isArray(from) || !Array.isArray(to) || from.length < 2 || to.length < 2) {
    return null;
  }
  const [fromLng, fromLat] = from.map(Number);
  const [toLng, toLat] = to.map(Number);
  if ([fromLng, fromLat, toLng, toLat].some((value) => !Number.isFinite(value))) {
    return null;
  }
  const EARTH_RADIUS_M = 6371000;
  const toRadians = (deg) => (deg * Math.PI) / 180;
  const dLat = toRadians(toLat - fromLat);
  const dLng = toRadians(toLng - fromLng);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRadians(fromLat)) * Math.cos(toRadians(toLat)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export const getPendingRideOffers = asyncHandler(async (req, res) => {
  const driverId = String(req.auth.sub);
  const [dispatchConfig, biddingDispatchConfig, driverDoc] = await Promise.all([
    resolveTransportDispatchConfig(),
    resolveTransportDispatchConfig({ bidding: true }),
    // This driver's last known position, to fill the same per-driver pickup
    // distance the live socket offer carries. lean + single field; null-safe.
    Driver.findById(driverId).select('location').lean(),
  ]);
  const driverCoords = driverDoc?.location?.coordinates;

  // An offer is only worth replaying while its dispatch is still plausibly
  // live. Beyond the whole search window the ride is either taken or about to
  // be closed as unmatched, and surfacing it would put a dead card on screen.
  //
  // This query spans rides of both kinds, so it uses whichever window is
  // longer: cutting at the regular one would hide a bidding ride that is still
  // being searched for when the admin has given bidding more time.
  const longestSearchSeconds = Math.max(
    dispatchConfig.maxSearchSeconds,
    biddingDispatchConfig.maxSearchSeconds,
  );
  const freshestDispatchAt = new Date(Date.now() - longestSearchSeconds * 1000);

  const rides = await Ride.find({
    status: RIDE_STATUS.SEARCHING,
    driverId: null,
    'dispatchTracking.notifiedDriverIds': driverId,
    'dispatchTracking.lastDispatchAttemptAt': { $gte: freshestDispatchAt },
  })
    .sort({ 'dispatchTracking.lastDispatchAttemptAt': -1 })
    .limit(5)
    .populate('userId', 'name phone countryCode')
    .lean();

  // Batched once for the whole page rather than per ride — mirrors the
  // socket dispatch path's own single lookup per wave, and these rides can
  // repeat the same vehicle type across several of them.
  const vehicleTypeIds = [...new Set(rides.map((r) => r.vehicleTypeId).filter(Boolean).map(String))];
  const vehicles = vehicleTypeIds.length
    ? await Vehicle.find({ _id: { $in: vehicleTypeIds } }).select('name').lean()
    : [];
  const vehicleNameById = new Map(vehicles.map((v) => [String(v._id), v.name || '']));

  const offers = rides
    .filter((ride) => !asIdSet(ride?.dispatchTracking?.rejectedDriverIds).has(driverId))
    .map((ride) => {
      const rider = ride.userId && typeof ride.userId === 'object' ? ride.userId : {};
      const lastDispatchAt = ride?.dispatchTracking?.lastDispatchAttemptAt
        ? new Date(ride.dispatchTracking.lastDispatchAttemptAt)
        : null;

      // How long the card should still count down for. Derived from when the
      // offer actually went out, so a driver who reconnects ten seconds late
      // sees five seconds left rather than a fresh full timer.
      const elapsedSeconds = lastDispatchAt
        ? Math.max(0, Math.round((Date.now() - lastDispatchAt.getTime()) / 1000))
        : 0;
      // A ride being bid on is offered on the admin's bidding clock, so the
      // card has to count down on the same one or it expires early.
      const rideDispatchConfig = ride.pricingNegotiationMode === 'driver_bid'
        ? biddingDispatchConfig
        : dispatchConfig;
      const expiresInSeconds = Math.max(
        1,
        rideDispatchConfig.retryWindowSeconds - elapsedSeconds,
      );

      return {
        rideId: String(ride._id),
        type: ride.serviceType || 'ride',
        serviceType: ride.serviceType || 'ride',
        userId: String(rider._id || ride.userId || ''),
        user: {
          id: String(rider._id || ride.userId || ''),
          name: rider.name || 'Customer',
          phone: rider.phone || '',
          countryCode: rider.countryCode || '',
        },
        pickupLocation: ride.pickupLocation,
        pickupAddress: ride.pickupAddress || '',
        dropLocation: ride.dropLocation,
        dropAddress: ride.dropAddress || '',
        stops: ride.stops || [],
        scheduledAt: ride.scheduledAt || null,
        estimatedDistanceMeters: ride.estimatedDistanceMeters || 0,
        estimatedDurationMinutes: ride.estimatedDurationMinutes || 0,
        pickupDistanceMeters: distanceBetweenCoordsMeters(
          driverCoords,
          ride.pickupLocation?.coordinates,
        ),
        vehicleTypeId: ride.vehicleTypeId ? String(ride.vehicleTypeId) : null,
        vehicleTypeIds: (ride.dispatchVehicleTypeIds || []).map(String),
        vehicleLabel: vehicleNameById.get(String(ride.vehicleTypeId || '')) || '',
        vehicleIconType: ride.vehicleIconType || '',
        vehicleIconUrl: ride.vehicleIconUrl || '',
        fare: ride.fare,
        baseFare: Number(ride.baseFare || ride.fare || 0),
        surgeMultiplier: Number(ride.surge?.multiplier || 1),
        tollCharges: serializeTollCharges(ride.tollCharges),
        bookingMode: ride.bookingMode || 'normal',
        pricingNegotiationMode: ride.pricingNegotiationMode || 'none',
        biddingStatus: ride.biddingStatus || 'none',
        bidding: { enabled: ride.pricingNegotiationMode === 'driver_bid' },
        paymentMethod: ride.paymentMethod,
        parcel: ride.parcel || null,
        intercity: ride.intercity || null,
        maxAttempts: rideDispatchConfig.maxAttempts,
        acceptRejectDurationSeconds: rideDispatchConfig.retryWindowSeconds,
        expiresInSeconds,
        requestExpiresAt: new Date(Date.now() + expiresInSeconds * 1000).toISOString(),
      };
    });

  // Keyed `offers` to match what the driver app reads.
  ok(res, { offers });
});

/// Declines an offer from the native lock-screen card, which has no socket to
/// send `rejectRide` on. An offer that has already closed is not an error:
/// there is nothing left to decline.
export const rejectRideOffer = asyncHandler(async (req, res) => {
  const { rideId } = req.params;
  const driverId = String(req.auth.sub);

  const offered = /^[0-9a-f]{24}$/i.test(rideId) && await Ride.exists({
    _id: rideId,
    status: RIDE_STATUS.SEARCHING,
    'dispatchTracking.notifiedDriverIds': driverId,
  });

  if (offered) {
    await markDriverRejectedFromDispatch(rideId, driverId);
  }

  ok(res, { rideId, rejected: Boolean(offered) });
});
