import { Router } from 'express';
import { authenticate } from '../../middlewares/authMiddleware.js';
import * as rewards from '../controllers/rewardsController.js';
import * as challenges from '../../challenges/controllers/challengeController.js';

export const rewardsModuleRouter = Router();
const r = rewardsModuleRouter;

/* ----------------------------- Rider rewards ----------------------------- */
r.get('/users/rewards', authenticate(['user']), rewards.getRiderRewards);
r.post('/users/rewards/:id/claim', authenticate(['user']), rewards.claimRiderReward);

/* ---------------------------- Driver rewards ----------------------------- */
r.get('/drivers/rewards', authenticate(['driver']), rewards.getDriverRewards);
r.post('/drivers/rewards/:id/claim', authenticate(['driver']), rewards.claimDriverReward);

/* -------------------------- Driver challenges ---------------------------- */
r.get('/drivers/challenges', authenticate(['driver']), challenges.getDriverChallengeList);
r.get('/drivers/challenges/:id', authenticate(['driver']), challenges.getDriverChallengeById);
r.post('/drivers/challenges/:id/claim', authenticate(['driver']), challenges.claimDriverChallengeById);

/* ------------------------------ Admin: rewards --------------------------- */
r.get('/admin/rewards/settings', authenticate(['admin']), rewards.getAdminRewardSettings);
r.patch('/admin/rewards/settings', authenticate(['admin']), rewards.updateAdminRewardSettings);
r.get('/admin/rewards/levels', authenticate(['admin']), rewards.getAdminRewardLevels);
r.post('/admin/rewards/levels', authenticate(['admin']), rewards.createAdminRewardLevel);
r.patch('/admin/rewards/levels/:id', authenticate(['admin']), rewards.updateAdminRewardLevel);
r.delete('/admin/rewards/levels/:id', authenticate(['admin']), rewards.deleteAdminRewardLevel);
r.post('/admin/rewards/upload-image', authenticate(['admin']), rewards.uploadRewardImage);
r.get('/admin/rewards/claims', authenticate(['admin']), rewards.getAdminRewardClaims);
r.patch('/admin/rewards/claims/:id', authenticate(['admin']), rewards.updateAdminRewardClaim);

/* ---------------------------- Admin: challenges -------------------------- */
r.get('/admin/driver-challenges', authenticate(['admin']), challenges.getAdminChallenges);
r.post('/admin/driver-challenges', authenticate(['admin']), challenges.createAdminChallenge);
r.patch('/admin/driver-challenges/:id', authenticate(['admin']), challenges.updateAdminChallenge);
r.delete('/admin/driver-challenges/:id', authenticate(['admin']), challenges.deleteAdminChallenge);
r.post('/admin/driver-challenges/upload-banner', authenticate(['admin']), challenges.uploadChallengeBanner);
r.get('/admin/driver-challenges/:id/progress', authenticate(['admin']), challenges.getAdminChallengeProgress);
r.patch('/admin/driver-challenges/:id/progress/:progressId', authenticate(['admin']), challenges.updateAdminChallengeProgress);
