import { getWalletSettings } from './appSettingsService.js';

/**
 * The one-time bonus a driver gets on approval, per class of vehicle.
 *
 * Set in Wallet Settings: a switch and one amount per class. The defaults apply
 * until an admin saves their own; a blank or 0 means no bonus for that class.
 */
const DEFAULT_AMOUNTS = { bike: 100, auto: 100, car: 150 };
const settingKey = (vehicleClass) => `joining_bonus_driver_${vehicleClass}`;

const money = (value) => {
  const parsed = Math.round(Number(value) * 100) / 100;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

/// Cleans the joining bonus fields of a Wallet Settings save; other fields pass through.
export const sanitizeJoiningBonusSettings = (values = {}) => {
  const clean = { ...values };
  Object.keys(DEFAULT_AMOUNTS).forEach((vehicleClass) => {
    const key = settingKey(vehicleClass);
    if (clean[key] !== undefined) clean[key] = String(money(clean[key]));
  });
  return clean;
};

export const getJoiningBonusConfig = async () => {
  const settings = await getWalletSettings();
  return {
    enabled: ['1', 'true', 'yes', 'on'].includes(String(settings.enable_joining_bonus ?? '1').trim().toLowerCase()),
    amounts: Object.fromEntries(
      Object.entries(DEFAULT_AMOUNTS).map(([vehicleClass, fallback]) => [
        vehicleClass,
        money(settings[settingKey(vehicleClass)] ?? fallback),
      ]),
    ),
  };
};
