import mongoose from "mongoose";
import { ApiError } from "../../../../utils/ApiError.js";
import { uploadDataUrl } from "../../../../utils/fileUpload.js";
import { Driver } from "../models/Driver.js";
import { Vehicle } from "../../admin/models/Vehicle.js";
import { DriverNeededDocument } from "../../admin/models/DriverNeededDocument.js";
import { emitToAdmins } from "../../services/dispatchService.js";
import { syncActiveVehicleToDriver } from "../services/vehicleSyncService.js";

const genericVehicleType = (vehicle = {}) => {
  const value = String(vehicle.icon_types || vehicle.name || "").toLowerCase();
  if (value.includes("bike") || value.includes("scooty")) return "bike";
  if (value.includes("auto")) return "auto";
  return "car";
};

/** Expanded document keys for one needed-document template. */
const templateKeys = (t) => {
  if (t.image_type === "front_back") return [t.front_key, t.back_key].filter(Boolean);
  if (t.image_type === "front") return [t.front_key].filter(Boolean);
  if (t.image_type === "back") return [t.back_key].filter(Boolean);
  return [t.key || t.front_key].filter(Boolean);
};

/** The required VEHICLE document keys (RC / insurance / PUC), from admin config. */
const requiredVehicleDocumentKeys = async () => {
  const templates = await DriverNeededDocument.find({
    active: true,
    template_type: "document",
    is_vehicle_document: true,
    is_required: true,
    account_type: { $in: ["individual", "both"] },
  }).lean();
  return templates.flatMap(templateKeys);
};

/** Upload one document data URL and return a normalized, pending document object. */
const buildVehicleDocument = async (documentKey, value) => {
  if (!value) return null;
  const dataUrl = typeof value === "string" ? value : value.dataUrl || value.previewUrl || value.secureUrl || value.url;
  if (!dataUrl) throw new ApiError(400, `${documentKey} must contain an image data URL`);

  // Already a hosted URL (not base64) — keep as-is.
  if (/^https?:\/\//i.test(dataUrl) || dataUrl.startsWith("/uploads/")) {
    return normalizedDoc(documentKey, dataUrl, value);
  }

  const uploaded = await uploadDataUrl({
    dataUrl,
    folder: `vehicle-documents/${documentKey}`,
    publicIdPrefix: `vehicle-${documentKey}`,
  });
  return normalizedDoc(documentKey, uploaded.secureUrl, value, uploaded);
};

const normalizedDoc = (documentKey, url, value = {}, uploaded = null) => {
  const identifyNumber = String(
    value.identifyNumber || value.identify_number || value.documentNumber || value.document_number || "",
  ).trim();
  const expiryDate = String(value.expiryDate || value.expiry_date || value.expiresAt || "").trim();
  return {
    key: documentKey,
    uploaded: true,
    uploadedAt: new Date().toISOString(),
    previewUrl: url,
    secureUrl: url,
    imageUrl: url,
    images: [url],
    url,
    ...(uploaded
      ? { publicId: uploaded.publicId, resourceType: uploaded.resourceType, format: uploaded.format, bytes: uploaded.bytes }
      : {}),
    identifyNumber,
    identify_number: identifyNumber,
    expiryDate,
    expiry_date: expiryDate,
    expiresAt: expiryDate,
    status: "pending",
    verificationStatus: "pending",
    reviewStatus: "pending",
  };
};

const mergePendingProfileChange = (current, field) => {
  const wasPending = current?.status === "pending";
  const fields = new Set(wasPending ? [...(current.fields || [])] : []);
  fields.add(field);
  return {
    status: "pending",
    fields: [...fields],
    requestedAt: wasPending && current.requestedAt ? current.requestedAt : new Date(),
    reviewedAt: null,
    reviewedBy: null,
  };
};

/** The vehicle document fields (RC/insurance/PUC) the add-vehicle flow collects. */
export const getVehicleDocumentTemplates = async (req, res) => {
  const templates = await DriverNeededDocument.find({
    active: true,
    template_type: "document",
    is_vehicle_document: true,
    account_type: { $in: ["individual", "both"] },
  })
    .sort({ createdAt: -1 })
    .lean();

  const fields = templates.flatMap((t) => {
    const base = {
      name: t.name || "Document",
      has_identify_number: Boolean(t.has_identify_number),
      has_expiry_date: Boolean(t.has_expiry_date),
      is_required: Boolean(t.is_required),
    };
    if (t.image_type === "front_back") {
      return [
        { ...base, key: t.front_key, name: `${t.name} (Front)` },
        { ...base, key: t.back_key, name: `${t.name} (Back)` },
      ];
    }
    if (t.image_type === "front") return [{ ...base, key: t.front_key }];
    if (t.image_type === "back") return [{ ...base, key: t.back_key }];
    return [{ ...base, key: t.key || t.front_key }];
  }).filter((f) => f.key);

  res.json({ success: true, data: { results: fields } });
};

export const getMyVehicles = async (req, res) => {
  const driver = await Driver.findById(req.auth.sub).select("vehicles activeVehicleId").lean();
  if (!driver) throw new ApiError(404, "Driver not found");
  res.json({
    success: true,
    data: { vehicles: driver.vehicles || [], activeVehicleId: driver.activeVehicleId || null },
  });
};

export const addMyVehicle = async (req, res) => {
  const driver = await Driver.findById(req.auth.sub);
  if (!driver) throw new ApiError(404, "Driver not found");

  const body = req.body || {};
  const requestedIds = [
    ...new Set(
      [...(Array.isArray(body.vehicleTypeIds) ? body.vehicleTypeIds : []), body.vehicleTypeId]
        .map((v) => String(v || "").trim())
        .filter(Boolean),
    ),
  ];
  if (!requestedIds.length) throw new ApiError(400, "Select at least one vehicle type");

  const found = await Vehicle.find({ _id: { $in: requestedIds } });
  const ordered = requestedIds
    .map((id) => found.find((v) => String(v._id) === String(id)))
    .filter(Boolean);
  if (ordered.length !== requestedIds.length || ordered.some((v) => v.active === false || Number(v.status) === 0)) {
    throw new ApiError(404, "Active vehicle type not found");
  }
  const primary = ordered[0];

  // Normalize + upload submitted documents, then check the required vehicle docs.
  const submitted = body.documents || {};
  const documents = {};
  for (const [key, value] of Object.entries(submitted)) {
    if (!value) continue;
    documents[key] = await buildVehicleDocument(key, value);
  }
  const requiredKeys = await requiredVehicleDocumentKeys();
  const missing = requiredKeys.filter((k) => !documents[k]);
  if (missing.length) throw new ApiError(400, `Missing required documents: ${missing.join(", ")}`);

  const now = new Date();
  const vehicle = {
    _id: new mongoose.Types.ObjectId(),
    vehicleType: genericVehicleType(primary),
    vehicleTypeId: primary._id,
    vehicleTypeIds: ordered.map((v) => v._id),
    vehicleIconType: primary.icon_types || genericVehicleType(primary),
    vehicleMake: String(body.vehicleMake || "").trim(),
    vehicleModel: String(body.vehicleModel || "").trim(),
    vehicleNumber: String(body.vehicleNumber || "").trim().toUpperCase(),
    vehicleColor: String(body.vehicleColor || "").trim(),
    vehicleImage: String(body.vehicleImage || "").trim(),
    registerFor: driver.registerFor || "taxi",
    serviceCategories: Array.isArray(driver.serviceCategories) ? driver.serviceCategories : [],
    documents,
    status: "pending",
    rejectionReason: "",
    reviewedAt: null,
    reviewedBy: null,
    createdAt: now,
    updatedAt: now,
  };

  driver.vehicles.push(vehicle);
  // Flag a pending profile change so the admin is notified and the badge counts
  // it — but DON'T touch approve/isOnline: the driver keeps earning on their
  // current vehicle while this new one awaits approval.
  driver.profileChangeRequest = mergePendingProfileChange(driver.profileChangeRequest, "new_vehicle");
  await driver.save();

  emitToAdmins("driver:profile_change:new", {
    driverId: String(driver._id),
    name: driver.name || "",
    phone: driver.phone || "",
    field: "new_vehicle",
    kind: "new_vehicle",
    createdAt: new Date().toISOString(),
  });

  res.status(201).json({
    success: true,
    message: "Vehicle added and sent to admin for approval",
    data: { vehicles: driver.vehicles, activeVehicleId: driver.activeVehicleId },
  });
};

export const switchActiveVehicle = async (req, res) => {
  const driver = await Driver.findById(req.auth.sub);
  if (!driver) throw new ApiError(404, "Driver not found");

  const vehicleId = String(req.body?.vehicleId || "").trim();
  if (!vehicleId) throw new ApiError(400, "vehicleId is required");

  const vehicle = (driver.vehicles || []).find((v) => String(v._id) === vehicleId);
  if (!vehicle) throw new ApiError(404, "Vehicle not found");
  if (vehicle.status !== "approved") throw new ApiError(400, "This vehicle is not approved yet");
  if (driver.isOnline) throw new ApiError(400, "Go offline before switching vehicles");

  driver.activeVehicleId = vehicle._id;
  syncActiveVehicleToDriver(driver);
  await driver.save();

  res.json({
    success: true,
    message: "Active vehicle switched",
    data: { vehicles: driver.vehicles, activeVehicleId: driver.activeVehicleId },
  });
};
