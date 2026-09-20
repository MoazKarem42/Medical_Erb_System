const bcrypt = require("bcryptjs");
const Doctor = require("../models/doctor.model");
const Branch = require("../models/branch.model");
const User = require("../models/user.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { SALT_ROUNDS } = require("../utils/constants");
const { DOCTOR } = require("../utils/roles");
const { getPagination, buildMeta } = require("../helpers/pagination");

//================== CREATE DOCTOR SERVICE

const createDoctorService = async (data) => {
  if (data.branch) {
    const branchExists = await Branch.findById(data.branch);
    if (!branchExists) {
      throw appError.createError(FAIL, "Branch not found", 404);
    }
  }

  if (data.email) {
    data.email = data.email.toLowerCase();
    const isOldDoctor = await Doctor.findOne({ email: data.email });
    if (isOldDoctor) {
      throw appError.createError(FAIL, "Doctor email already exists", 409);
    }
  }

  if (data.licenseNumber) {
    const isOldLicense = await Doctor.findOne({ licenseNumber: data.licenseNumber });
    if (isOldLicense) {
      throw appError.createError(FAIL, "License number already exists", 409);
    }
  }

  // Handle User account creation if password provided
  if (data.password) {
    if (!data.email) {
      throw appError.createError(
        FAIL,
        "Email is required to create a user account for the doctor",
        400,
      );
    }

    const isOldUser = await User.findOne({ email: data.email.toLowerCase() });
    if (isOldUser) {
      throw appError.createError(FAIL, "User with this email already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

    const newUser = new User({
      clinicId: data.clinicId,
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone || "",
      password: hashedPassword,
      role: DOCTOR,
      branch: data.branch || null,
    });

    await newUser.save();
    data.user = newUser._id;
    delete data.password;
  } else if (data.user) {
    const userExists = await User.findById(data.user);
    if (!userExists) {
      throw appError.createError(FAIL, "User not found", 404);
    }
  }

  const newDoctor = new Doctor(data);
  await newDoctor.save();

  await newDoctor.populate([
    { path: "branch", select: "name address phone" },
    { path: "user", select: "name email role phone" },
  ]);

  return newDoctor;
};

//================== GET ALL DOCTORS SERVICE

const getAllDoctorsService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = { clinicId: query.clinicId };

  if (typeof query.isActive !== "undefined") {
    filter.isActive = query.isActive === "true" || query.isActive === true;
  } else {
    filter.isActive = true;
  }

  if (query.branch) filter.branch = query.branch;
  if (query.specialty) filter.specialty = { $regex: query.specialty, $options: "i" };
  if (query.gender) filter.gender = query.gender;
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: "i" } },
      { email: { $regex: query.search, $options: "i" } },
      { phone: { $regex: query.search, $options: "i" } },
      { specialty: { $regex: query.search, $options: "i" } },
      { qualification: { $regex: query.search, $options: "i" } },
    ];
  }

  const [doctors, total] = await Promise.all([
    Doctor.find(filter)
      .populate("branch", "name")
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Doctor.countDocuments(filter),
  ]);

  return { doctors, meta: buildMeta({ page, limit, total }) };
};

//================== GET DOCTOR BY ID SERVICE

const getDoctorByIdService = async (id, clinicId) => {
  const doctor = await Doctor.findOne({ _id: id, clinicId, isActive: true })
    .populate("branch", "name")
    .populate("user", "name email role")
    .lean();

  if (!doctor) {
    throw appError.createError(FAIL, "Doctor not found", 404);
  }

  return doctor;
};

//================== UPDATE DOCTOR SERVICE

const updateDoctorService = async (id, clinicId, data) => {
  if (data.branch) {
    const branchExists = await Branch.findById(data.branch);
    if (!branchExists) {
      throw appError.createError(FAIL, "Branch not found", 404);
    }
  }

  if (data.user) {
    const userExists = await User.findById(data.user);
    if (!userExists) {
      throw appError.createError(FAIL, "User not found", 404);
    }
  }

  if (data.email) {
    data.email = data.email.toLowerCase();
    const isOldDoctor = await Doctor.findOne({
      email: data.email,
      _id: { $ne: id },
    });
    if (isOldDoctor) {
      throw appError.createError(FAIL, "Doctor email already exists", 409);
    }
  }

  if (data.licenseNumber) {
    const isOldLicense = await Doctor.findOne({
      licenseNumber: data.licenseNumber,
      _id: { $ne: id },
    });
    if (isOldLicense) {
      throw appError.createError(FAIL, "License number already exists", 409);
    }
  }

  const updatedDoctor = await Doctor.findOneAndUpdate(
    { _id: id, clinicId, isActive: true },
    data,
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("branch", "name")
    .populate("user", "name email role");

  if (!updatedDoctor) {
    throw appError.createError(FAIL, "Doctor not found", 404);
  }

  return updatedDoctor;
};

//================== DELETE DOCTOR SERVICE (Soft Delete)

const deleteDoctorService = async (id, clinicId) => {
  const deletedDoctor = await Doctor.findOneAndUpdate(
    { _id: id, clinicId, isActive: true },
    { isActive: false },
    { new: true },
  );

  if (!deletedDoctor) {
    throw appError.createError(FAIL, "Doctor not found", 404);
  }

  if (deletedDoctor.user) {
    await User.findByIdAndUpdate(deletedDoctor.user, { isActive: false });
  }

  return deletedDoctor;
};

module.exports = {
  createDoctorService,
  getAllDoctorsService,
  getDoctorByIdService,
  updateDoctorService,
  deleteDoctorService,
};
