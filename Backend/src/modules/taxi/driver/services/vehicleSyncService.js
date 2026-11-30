// Keeps a driver's flat top-level vehicle fields in sync with their active,
// approved vehicle. Dispatch/matching read only the flat fields, so mirroring
// the active vehicle here lets drivers own several vehicles without touching
// any dispatch code.

/** The flat vehicle fields derived from one vehicle sub-document. */
export const flatFieldsFromVehicle = (vehicle = {}) => ({
  vehicleType: vehicle.vehicleType || '',
  vehicleTypeId: vehicle.vehicleTypeId || null,
  vehicleTypeIds: Array.isArray(vehicle.vehicleTypeIds) ? vehicle.vehicleTypeIds : [],
  vehicleIconType: vehicle.vehicleIconType || 'car',
  vehicleMake: vehicle.vehicleMake || '',
  vehicleModel: vehicle.vehicleModel || '',
  vehicleNumber: vehicle.vehicleNumber || '',
  vehicleColor: vehicle.vehicleColor || '',
  vehicleImage: vehicle.vehicleImage || '',
  registerFor: vehicle.registerFor || 'taxi',
  serviceCategories: Array.isArray(vehicle.serviceCategories) ? vehicle.serviceCategories : [],
});

/** The driver's active vehicle sub-document, or null. */
export const getActiveVehicle = (driver) => {
  if (!driver || !Array.isArray(driver.vehicles) || !driver.vehicles.length) return null;
  const activeId = driver.activeVehicleId ? String(driver.activeVehicleId) : '';
  if (activeId) {
    const found = driver.vehicles.find((v) => String(v._id) === activeId);
    if (found) return found;
  }
  return null;
};

/**
 * Mutate a mongoose driver doc so its flat vehicle fields mirror the active,
 * approved vehicle. No-op if there is no active approved vehicle (keeps whatever
 * the flat fields already hold). Returns the driver for chaining.
 */
export const syncActiveVehicleToDriver = (driver) => {
  const active = getActiveVehicle(driver);
  if (!active || active.status !== 'approved') return driver;
  Object.assign(driver, flatFieldsFromVehicle(active));
  return driver;
};
