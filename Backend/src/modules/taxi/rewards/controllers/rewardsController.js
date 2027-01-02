import { env } from '../../../../config/env.js';
import { uploadDataUrl } from '../../../../utils/fileUpload.js';
import { asyncHandler } from '../../../../utils/asyncHandler.js';
import { ApiError } from '../../../../utils/ApiError.js';
import {
  getUserRewards,
  claimReward,
  getRewardSetting,
  serializeRewardSetting,
  updateRewardSetting,
  listRewardLevels,
  createRewardLevel,
  updateRewardLevel,
  deleteRewardLevel,
  listRewardClaims,
  updateRewardClaim,
} from '../services/rewardsService.js';

/* ----------------------------- app-facing ----------------------------- */

export const getRiderRewards = asyncHandler(async (req, res) => {
  const data = await getUserRewards(req.auth.sub, 'user');
  res.json({ success: true, data });
});

export const claimRiderReward = asyncHandler(async (req, res) => {
  const data = await claimReward({
    ownerId: req.auth.sub,
    audience: 'user',
    rewardId: req.params.id,
    address: req.body?.address,
    size: req.body?.size,
  });
  res.status(201).json({ success: true, data, message: 'Claim request sent' });
});

export const getDriverRewards = asyncHandler(async (req, res) => {
  const data = await getUserRewards(req.auth.sub, 'driver');
  res.json({ success: true, data });
});

export const claimDriverReward = asyncHandler(async (req, res) => {
  const data = await claimReward({
    ownerId: req.auth.sub,
    audience: 'driver',
    rewardId: req.params.id,
    address: req.body?.address,
    size: req.body?.size,
  });
  res.status(201).json({ success: true, data, message: 'Claim request sent' });
});

/* ------------------------------- admin -------------------------------- */

export const getAdminRewardSettings = asyncHandler(async (req, res) => {
  const setting = await getRewardSetting();
  res.json({ success: true, data: serializeRewardSetting(setting) });
});

export const updateAdminRewardSettings = asyncHandler(async (req, res) => {
  const data = await updateRewardSetting(req.body || {});
  res.json({ success: true, data, message: 'Reward settings updated' });
});

export const getAdminRewardLevels = asyncHandler(async (req, res) => {
  const data = await listRewardLevels({ audience: req.query?.audience });
  res.json({ success: true, data: { results: data } });
});

export const createAdminRewardLevel = asyncHandler(async (req, res) => {
  const data = await createRewardLevel(req.body || {});
  res.status(201).json({ success: true, data, message: 'Reward created' });
});

export const updateAdminRewardLevel = asyncHandler(async (req, res) => {
  const data = await updateRewardLevel(req.params.id, req.body || {});
  res.json({ success: true, data, message: 'Reward updated' });
});

export const deleteAdminRewardLevel = asyncHandler(async (req, res) => {
  const data = await deleteRewardLevel(req.params.id);
  res.json({ success: true, data, message: 'Reward deleted' });
});

export const uploadRewardImage = asyncHandler(async (req, res) => {
  const image = req.body?.image;
  if (!image) throw new ApiError(400, 'Image data is required');
  const uploadResult = await uploadDataUrl({
    dataUrl: image,
    folder: `${env.uploads.folder}/rewards`,
    publicIdPrefix: 'reward',
  });
  res.json({ success: true, data: { url: uploadResult.secureUrl, publicId: uploadResult.publicId } });
});

export const getAdminRewardClaims = asyncHandler(async (req, res) => {
  const data = await listRewardClaims({
    audience: req.query?.audience,
    status: req.query?.status,
    page: req.query?.page,
    limit: req.query?.limit,
  });
  res.json({ success: true, data });
});

export const updateAdminRewardClaim = asyncHandler(async (req, res) => {
  const data = await updateRewardClaim(req.params.id, {
    status: req.body?.status,
    adminNote: req.body?.adminNote,
  });
  res.json({ success: true, data, message: 'Claim updated' });
});
