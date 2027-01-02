import mongoose from 'mongoose';

const rewardClaimSchema = new mongoose.Schema(
  {
    userId: {
      // A TaxiUser id, OR a TaxiDriver id when audience === 'driver'.
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    audience: {
      type: String,
      enum: ['user', 'driver'],
      default: 'user',
      index: true,
    },
    rewardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TaxiRewardLevel',
      required: true,
    },
    // Snapshot so the claim still reads right if the reward is later edited/deleted.
    rewardTitle: { type: String, default: '' },
    rewardImage: { type: String, default: '' },
    rewardType: { type: String, default: 'gift' },
    walletAmount: { type: Number, default: 0 },
    rideCount: { type: Number, default: 0 },
    completedRidesAtClaim: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'delivered', 'rejected'],
      default: 'pending',
      index: true,
    },
    adminNote: { type: String, default: '' },
    address: { type: String, default: '' },
    size: { type: String, default: '' },
    processedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

rewardClaimSchema.index({ userId: 1, rewardId: 1 }, { unique: true });

export const RewardClaim =
  mongoose.models.TaxiRewardClaim || mongoose.model('TaxiRewardClaim', rewardClaimSchema);
