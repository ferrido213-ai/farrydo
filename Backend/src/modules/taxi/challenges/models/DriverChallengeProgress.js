import mongoose from 'mongoose';

const driverChallengeProgressSchema = new mongoose.Schema(
  {
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TaxiDriverChallenge',
      required: true,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TaxiDriver',
      required: true,
    },
    // IST date keys that counted towards the challenge.
    qualifiedDays: { type: [String], default: [] },
    qualifiedCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'claimed', 'paid', 'rejected'],
      default: 'in_progress',
      index: true,
    },
    completedAt: { type: Date, default: null },
    claimedAt: { type: Date, default: null },
    paidAt: { type: Date, default: null },
    paidAmount: { type: Number, default: 0 },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true },
);

driverChallengeProgressSchema.index({ challengeId: 1, driverId: 1 }, { unique: true });

export const DriverChallengeProgress =
  mongoose.models.TaxiDriverChallengeProgress ||
  mongoose.model('TaxiDriverChallengeProgress', driverChallengeProgressSchema);
