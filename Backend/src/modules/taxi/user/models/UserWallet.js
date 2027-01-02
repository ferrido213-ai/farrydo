import mongoose from 'mongoose';

const walletTransactionSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ['credit', 'debit'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    title: {
      type: String,
      default: '',
      trim: true,
    },
    counterpartyPhone: {
      type: String,
      default: '',
      trim: true,
    },
    provider: {
      type: String,
      default: '',
      trim: true,
    },
    providerOrderId: {
      type: String,
      default: '',
      trim: true,
    },
    providerPaymentId: {
      type: String,
      default: '',
      trim: true,
    },
    referenceKey: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: true, timestamps: true },
);

const userWalletSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TaxiUser',
      required: true,
    },
    balance: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    refundWallet: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Ring-fenced inside `balance`: it can pay for rides but can never be
    // withdrawn/transferred. Always clamp on read:
    //   lockedCashback = clamp(0, min(cashbackBalance, balance))
    //   withdrawable   = balance - lockedCashback
    cashbackBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Claims for the bonus on a paid top-up; see creditUserTopUpBonus.
    topUpBonusGrantedAt: {
      type: Date,
      default: null,
    },
    topUpBonusPaymentIds: {
      type: [String],
      default: undefined,
      select: false,
    },
    transactions: {
      type: [walletTransactionSchema],
      default: [],
    },
  },
  { timestamps: true },
);

userWalletSchema.index({ userId: 1 }, { unique: true });

export const UserWallet = mongoose.models.TaxiUserWallet || mongoose.model('TaxiUserWallet', userWalletSchema);
