const Clinic = require("../models/clinic.model");
const Patient = require("../models/patient.model");
const Doctor = require("../models/doctor.model");
const Branch = require("../models/branch.model");
const Appointment = require("../models/appointment.model");
const cloudinary = require("../config/cloudinary");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");

// Helper to determine attachment file type for schema
const resolveFileType = (mimetype = "") => {
  if (mimetype.startsWith("image/")) return "image";
  if (mimetype === "application/pdf") return "pdf";
  if (
    mimetype.includes("word") ||
    mimetype.includes("document") ||
    mimetype.includes("text") ||
    mimetype.includes("sheet") ||
    mimetype.includes("excel") ||
    mimetype.includes("presentation") ||
    mimetype.includes("powerpoint")
  ) {
    return "document";
  }
  return "other";
};

// Helper to determine Cloudinary resource_type
const resolveCloudinaryResourceType = (mimetype = "") => {
  if (mimetype.startsWith("image/")) return "image";
  if (mimetype.startsWith("video/")) return "video";
  return "raw";
};

// Standard populate helper for medical record queries
const populateMedicalRecord = (query) => {
  return query
    .populate("clinicId", "name logo phone email address")
    .populate("branch", "name address phone")
    .populate("patient", "name phone email gender dateOfBirth")
    .populate("doctor", "name specialty phone email")
    .populate("appointment", "date startTime endTime type status");
};

// Upload single file to Cloudinary and format for attachment schema
const uploadAttachmentToCloudinary = async (file) => {
  const uploadResult = await cloudinary.uploader.upload(file.path, {
    resource_type: resolveCloudinaryResourceType(file.mimetype),
    folder: "clinics-erb/medical-records",
    use_filename: true,
    unique_filename: true,
    filename_override: file.originalname,
  });

  return {
    name: file.originalname,
    url: uploadResult.secure_url,
    publicId: uploadResult.public_id,
    resourceType: uploadResult.resource_type,
    type: resolveFileType(file.mimetype),
    size: file.size || 0,
    uploadedAt: new Date(),
  };
};

// Upload multiple files to Cloudinary
const uploadMultipleAttachments = async (files = []) => {
  if (!files || files.length === 0) return [];
  const uploadPromises = files.map((file) => uploadAttachmentToCloudinary(file));
  return Promise.all(uploadPromises);
};

// Delete attachment asset from Cloudinary
const deleteCloudinaryAttachment = async (publicId, resourceType = "image") => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType || "image",
    });
    if (resourceType === "raw") {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: "raw",
      });
    }
  } catch (err) {
    console.error("Cloudinary file deletion error:", err);
  }
};

// Validate entity references for medical record
const validateMedicalRecordReferences = async (data, isUpdate = false) => {
  if (data.clinicId || !isUpdate) {
    const clinic = await Clinic.findOne({ _id: data.clinicId, isActive: true });
    if (!clinic) {
      throw appError.createError(FAIL, "Clinic not found or inactive", 404);
    }
  }

  if (data.patient || !isUpdate) {
    const patient = await Patient.findById(data.patient);
    if (!patient) {
      throw appError.createError(FAIL, "Patient not found", 404);
    }
  }

  if (data.doctor || !isUpdate) {
    const doctor = await Doctor.findOne({ _id: data.doctor, isActive: true });
    if (!doctor) {
      throw appError.createError(FAIL, "Doctor not found or inactive", 404);
    }
  }

  if (data.branch) {
    const branch = await Branch.findById(data.branch);
    if (!branch) {
      throw appError.createError(FAIL, "Branch not found", 404);
    }
  }

  if (data.appointment) {
    const appointment = await Appointment.findById(data.appointment);
    if (!appointment) {
      throw appError.createError(FAIL, "Appointment not found", 404);
    }
  }
};

// Build filter object for getAll query
const buildMedicalRecordFilter = (query) => {
  const filter = {};

  if (query.includeDeleted === "true" || query.includeDeleted === true) {
    // include all
  } else if (query.deletedOnly === "true" || query.deletedOnly === true) {
    filter.isDeleted = true;
  } else {
    filter.isDeleted = false;
  }

  if (query.clinicId) filter.clinicId = query.clinicId;
  if (query.branch) filter.branch = query.branch;
  if (query.patient) filter.patient = query.patient;
  if (query.doctor) filter.doctor = query.doctor;
  if (query.appointment) filter.appointment = query.appointment;

  if (typeof query.isPrinted !== "undefined") {
    filter.isPrinted = query.isPrinted === "true" || query.isPrinted === true;
  }

  if (query.visitDate || query.date) {
    const targetDate = query.visitDate || query.date;
    const d = new Date(targetDate);
    const startOfDay = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0)
    );
    const endOfDay = new Date(
      Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999)
    );
    filter.visitDate = { $gte: startOfDay, $lte: endOfDay };
  }

  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: "i" } },
      { diagnosis: { $regex: query.search, $options: "i" } },
      { note: { $regex: query.search, $options: "i" } },
    ];
  }

  return filter;
};

module.exports = {
  resolveFileType,
  resolveCloudinaryResourceType,
  populateMedicalRecord,
  uploadAttachmentToCloudinary,
  uploadMultipleAttachments,
  deleteCloudinaryAttachment,
  validateMedicalRecordReferences,
  buildMedicalRecordFilter,
};
