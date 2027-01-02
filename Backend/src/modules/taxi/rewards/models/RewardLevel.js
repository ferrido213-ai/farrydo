import mongoose from 'mongoose';

const rewardLevelSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    rideCount: {
      type: Number,
      required: true,
      min: 1,
    },
    image: {
      type: String,
      default: '',
      trim: true,
    },
    rewardType: {
      type: String,
      enum: ['gift', 'coupon'],
      default: 'gift',
    },
    walletAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    audience: {
      type: String,
      enum: ['user', 'driver'],
      default: 'user',
      index: true,
    },
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

rewardLevelSchema.index({ audience: 1, rideCount: 1, sortOrder: 1 });

export const RewardLevel =
  mongoose.models.TaxiRewardLevel || mongoose.model('TaxiRewardLevel', rewardLevelSchema);
