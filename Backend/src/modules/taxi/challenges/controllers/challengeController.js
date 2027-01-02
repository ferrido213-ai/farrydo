import { env } from '../../../../config/env.js';
import { uploadDataUrl } from '../../../../utils/fileUpload.js';
import { asyncHandler } from '../../../../utils/asyncHandler.js';
import { ApiError } from '../../../../utils/ApiError.js';
import {
  getDriverChallenges,
  getDriverChallengeDetail,
  claimDriverChallenge,
  listDriverChallengesAdmin,
  createDriverChallengeAdmin,
  updateDriverChallengeAdmin,
  deleteDriverChallengeAdmin,
  listChallengeProgressAdmin,
  updateChallengeProgressAdmin,
} from '../services/challengeService.js';

/* ----------------------------- driver app ----------------------------- */

export const getDriverChallengeList = asyncHandler(async (req, res) => {
  const data = await getDriverChallenges(req.auth.sub);
  res.json({ success: true, data: { items: data } });
});

export const getDriverChallengeById = asyncHandler(async (req, res) => {
  const data = await getDriverChallengeDetail(req.auth.sub, req.params.id);
  res.json({ success: true, data });
});

export const claimDriverChallengeById = asyncHandler(async (req, res) => {
  const data = await claimDriverChallenge(req.auth.sub, req.params.id);
  res.json({ success: true, data, message: 'Challenge claim processed' });
});

/* ------------------------------- admin -------------------------------- */

export const getAdminChallenges = asyncHandler(async (req, res) => {
  const data = await listDriverChallengesAdmin();
  res.json({ success: true, data: { results: data } });
});

export const createAdminChallenge = asyncHandler(async (req, res) => {
  const data = await createDriverChallengeAdmin(req.body || {});
  res.status(201).json({ success: true, data, message: 'Challenge created' });
});

export const updateAdminChallenge = asyncHandler(async (req, res) => {
  const data = await updateDriverChallengeAdmin(req.params.id, req.body || {});
  res.json({ success: true, data, message: 'Challenge updated' });
});

export const deleteAdminChallenge = asyncHandler(async (req, res) => {
  const data = await deleteDriverChallengeAdmin(req.params.id);
  res.json({ success: true, data, message: 'Challenge deleted' });
});

export const uploadChallengeBanner = asyncHandler(async (req, res) => {
  const image = req.body?.image;
  if (!image) throw new ApiError(400, 'Image data is required');
  const uploadResult = await uploadDataUrl({
    dataUrl: image,
    folder: `${env.uploads.folder}/challenges`,
    publicIdPrefix: 'challenge',
  });
  res.json({ success: true, data: { url: uploadResult.secureUrl, publicId: uploadResult.publicId } });
});

export const getAdminChallengeProgress = asyncHandler(async (req, res) => {
  const data = await listChallengeProgressAdmin(req.params.id);
  res.json({ success: true, data: { results: data } });
});

export const updateAdminChallengeProgress = asyncHandler(async (req, res) => {
  const data = await updateChallengeProgressAdmin(req.params.id, req.params.progressId, {
    status: req.body?.status,
    adminNote: req.body?.adminNote,
  });
  res.json({ success: true, data, message: 'Progress updated' });
});
