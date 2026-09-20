const Clinic = require("../models/clinic.model");
const Branch = require("../models/branch.model");
const cloudinary = require("../config/cloudinary");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");

//================== CREATE CLINIC SERVICE

const createClinicService = async (req) => {
  const data = { ...req.body };

  if (data.name) {
    const existingClinic = await Clinic.findOne({
      name: { $regex: new RegExp(`^${data.name.trim()}$`, "i") },
    });
    if (existingClinic) {
      throw appError.createError(FAIL, "Clinic with this name already exists", 409);
    }
  }

  if (data.email) {
    data.email = data.email.toLowerCase().trim();
    const existingEmail = await Clinic.findOne({ email: data.email });
    if (existingEmail) {
      throw appError.createError(FAIL, "Clinic email already exists", 409);
    }
  }

  if (data.taxNumber) {
    data.taxNumber = data.taxNumber.trim();
    const existingTax = await Clinic.findOne({ taxNumber: data.taxNumber });
    if (existingTax) {
      throw appError.createError(FAIL, "Clinic tax number already exists", 409);
    }
  }

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    data.logo = uploadedImage.secure_url;
  }

  const newClinic = new Clinic(data);
  await newClinic.save();

  return newClinic;
};

//================== GET ALL CLINICS SERVICE

const getAllClinicsService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (typeof query.isActive !== "undefined") {
    filter.isActive = query.isActive === "true" || query.isActive === true;
  } else {
    filter.isActive = true;
  }

  if (query._id) {
    filter._id = query._id;
  }

  if (query.search) {
    filter.name = { $regex: query.search, $options: "i" };
  }

  const [clinics, total] = await Promise.all([
    Clinic.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Clinic.countDocuments(filter),
  ]);

  return { clinics, meta: buildMeta({ page, limit, total }) };
};

//================== GET CLINIC BY ID SERVICE

const getClinicByIdService = async (id) => {
  const clinic = await Clinic.findOne({ _id: id, isActive: true });

  if (!clinic) {
    throw appError.createError(FAIL, "Clinic not found", 404);
  }

  return clinic;
};

//================== UPDATE CLINIC SERVICE

const updateClinicService = async (id, req) => {
  const data = { ...req.body };

  if (data.name) {
    const existingClinic = await Clinic.findOne({
      name: { $regex: new RegExp(`^${data.name.trim()}$`, "i") },
      _id: { $ne: id },
    });
    if (existingClinic) {
      throw appError.createError(FAIL, "Clinic with this name already exists", 409);
    }
  }

  if (data.email) {
    data.email = data.email.toLowerCase().trim();
    const existingEmail = await Clinic.findOne({
      email: data.email,
      _id: { $ne: id },
    });
    if (existingEmail) {
      throw appError.createError(FAIL, "Clinic email already exists", 409);
    }
  }

  if (data.taxNumber) {
    data.taxNumber = data.taxNumber.trim();
    const existingTax = await Clinic.findOne({
      taxNumber: data.taxNumber,
      _id: { $ne: id },
    });
    if (existingTax) {
      throw appError.createError(FAIL, "Clinic tax number already exists", 409);
    }
  }

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    data.logo = uploadedImage.secure_url;
  }

  const updatedClinic = await Clinic.findOneAndUpdate(
    { _id: id, isActive: true },
    data,
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedClinic) {
    throw appError.createError(FAIL, "Clinic not found", 404);
  }

  return updatedClinic;
};

//================== DELETE CLINIC SERVICE (Soft Delete)

const deleteClinicService = async (id) => {
  const deletedClinic = await Clinic.findOneAndUpdate(
    { _id: id, isActive: true },
    { isActive: false },
    { new: true },
  );

  if (!deletedClinic) {
    throw appError.createError(FAIL, "Clinic not found", 404);
  }

  // Delete all branches belonging to this clinic
  await Branch.deleteMany({ clinicId: id });

  return deletedClinic;
};

module.exports = {
  createClinicService,
  getAllClinicsService,
  getClinicByIdService,
  updateClinicService,
  deleteClinicService,
};
