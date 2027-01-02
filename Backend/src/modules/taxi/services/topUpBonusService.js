import { getWalletSettings } from './appSettingsService.js';

/**
 * Bonus given after someone pays money into their wallet.
 *
 * Set per audience in Wallet Settings: a switch, a list of "top up at least X,
 * get Y" steps, and whether it is paid once per person or on every top-up. Only
 * gateway-verified payments reach this code.
 */
const AUDIENCES = ['driver', 'user'];
const MAX_STEPS = 10;

const isOn = (value, fallback) =>
  value === undefined || value === null || value === ''
    ? fallback
    : ['1', 'true', 'yes', 'on'].includes(String(value).trim().toLowerCase());

const money = (value) => {
  const parsed = Math.round(Number(value) * 100) / 100;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

export const normalizeTopUpBonusSteps = (steps) =>
  (Array.isArray(steps) ? steps : [])
    .map((step) => ({ min_topup: money(step?.min_topup), bonus: money(step?.bonus) }))
    .filter((step) => step.min_topup > 0 && step.bonus > 0)
    .sort((a, b) => a.min_topup - b.min_topup)
    .slice(0, MAX_STEPS);

/// Cleans the bonus fields of a Wallet Settings save; other fields pass through.
export const sanitizeTopUpBonusSettings = (values = {}) => {
  const clean = { ...values };
  AUDIENCES.forEach((audience) => {
    const key = `topup_bonus_${audience}_steps`;
    if (clean[key] !== undefined) clean[key] = normalizeTopUpBonusSteps(clean[key]);
  });
  return clean;
};

export const getTopUpBonusConfig = async (audience) => {
  const settings = await getWalletSettings();
  const steps = normalizeTopUpBonusSteps(settings[`topup_bonus_${audience}_steps`]);
  return {
    enabled: isOn(settings[`topup_bonus_${audience}_enabled`], false) && steps.length > 0,
    firstOnly: isOn(settings[`topup_bonus_${audience}_first_only`], true),
    steps,
  };
};

/// The highest step the payment reaches; steps do not add up.
export const bonusForTopUp = (config, amount) => {
  if (!config.enabled) return 0;
  const reached = config.steps.filter((step) => Number(amount) >= step.min_topup);
  return reached.length ? reached[reached.length - 1].bonus : 0;
};
