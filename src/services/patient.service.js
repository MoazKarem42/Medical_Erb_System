const Patient = require("../models/patient.model");
const Branch = require("../models/branch.model");
const cloudinary = require("../config/cloudinary");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");

//================== CREATE PATIENT SERVICE

const createPatientService = async (req) => {
  const data = { ...req.body };

  // Check if branch exists
  const branchExists = await Branch.findById(data.branch);
  if (!branchExists) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  // Check duplicate nationalId if provided
  if (data.nationalId) {
    data.nationalId = data.nationalId.trim();
    const existingPatient = await Patient.findOne({ nationalId: data.nationalId });
    if (existingPatient) {
      throw appError.createError(
        FAIL,
        "Patient with this national ID already exists",
        409,
      );
    }
  }

  if (data.email) {
    data.email = data.email.toLowerCase().trim();
  }

  // Handle photo upload if present
  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    data.photo = uploadedImage.secure_url;
  }

  if (req.user) {
    data.createdBy = req.user._id || req.user.id;
  }

  const newPatient = new Patient(data);
  await newPatient.save();

  await newPatient.populate([
    { path: "branch", select: "name phone address" },
    { path: "createdBy", select: "name email role" },
  ]);

  return newPatient;
};

//================== GET ALL PATIENTS SERVICE

const getAllPatientsService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (query.branch) {
    filter.branch = query.branch;
  }

  if (query.createdBy) {
    filter.createdBy = query.createdBy;
  }

  if (query.search) {
    filter.name = { $regex: query.search, $options: "i" };
  }

  const [patients, total] = await Promise.all([
    Patient.find(filter)
      .populate("branch", "name phone address")
      .populate("createdBy", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Patient.countDocuments(filter),
  ]);

  return { patients, meta: buildMeta({ page, limit, total }) };
};

//================== GET PATIENT BY ID SERVICE

const getPatientByIdService = async (id) => {
  const patient = await Patient.findById(id)
    .populate("branch", "name phone address")
    .populate("createdBy", "name email role");

  if (!patient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  return patient;
};

//================== UPDATE PATIENT SERVICE

const updatePatientService = async (id, req) => {
  const data = { ...req.body };

  if (data.branch) {
    const branchExists = await Branch.findById(data.branch);
    if (!branchExists) {
      throw appError.createError(FAIL, "Branch not found", 404);
    }
  }

  if (data.nationalId) {
    data.nationalId = data.nationalId.trim();
    const existingPatient = await Patient.findOne({
      nationalId: data.nationalId,
      _id: { $ne: id },
    });
    if (existingPatient) {
      throw appError.createError(
        FAIL,
        "Patient with this national ID already exists",
        409,
      );
    }
  }

  if (data.email) {
    data.email = data.email.toLowerCase().trim();
  }

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    data.photo = uploadedImage.secure_url;
  }

  const updatedPatient = await Patient.findByIdAndUpdate(
    id,
    data,
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("branch", "name phone address")
    .populate("createdBy", "name email role");

  if (!updatedPatient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  return updatedPatient;
};

//================== DELETE PATIENT SERVICE (Hard Delete)

const deletePatientService = async (id) => {
  const deletedPatient = await Patient.findByIdAndDelete(id);

  if (!deletedPatient) {
    throw appError.createError(FAIL, "Patient not found", 404);
  }

  return deletedPatient;
};

module.exports = {
  createPatientService,
  getAllPatientsService,
  getPatientByIdService,
  updatePatientService,
  deletePatientService,
};
