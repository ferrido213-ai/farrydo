import mongoose from 'mongoose';

const driverChallengeSchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    terms: { type: [String], default: [] },
    bannerImage: { type: String, default: '', trim: true },
    // IST calendar days, inclusive. 'YYYY-MM-DD'.
    startDate: { type: String, default: '', trim: true },
    endDate: { type: String, default: '', trim: true },
    requiredDays: {
      type: Number,
      required: true,
      min: 1,
    },
    minActiveMinutes: {
      type: Number,
      default: 480,
      min: 0,
    },
    minTrips: {
      type: Number,
      default: 1,
      min: 0,
    },
    vehicleTypeIds: {
      type: [mongoose.Schema.Types.ObjectId],
      default: [],
    },
    serviceLocationIds: {
      type: [mongoose.Schema.Types.ObjectId],
      default: [],
    },
    rewardLabel: { type: String, default: '', trim: true },
    rewardAmount: { type: Number, default: 0, min: 0 },
    autoPay: { type: Boolean, default: true },
    active: { type: Boolean, default: true, index: true },
    // Last IST date the nightly sweep judged for this challenge.
    evaluatedThrough: { type: String, default: '' },
  },
  { timestamps: true },
);

export const DriverChallenge =
  mongoose.models.TaxiDriverChallenge ||
  mongoose.model('TaxiDriverChallenge', driverChallengeSchema);
