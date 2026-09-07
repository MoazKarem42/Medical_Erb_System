const Branch = require("../models/branch.model");
const Clinic = require("../models/clinic.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");

//================== CREATE BRANCH SERVICE

const createBranchService = async (data) => {
  // Check if clinic exists and is active
  const clinicExists = await Clinic.findOne({ _id: data.clinic, isActive: true });
  if (!clinicExists) {
    throw appError.createError(FAIL, "Clinic not found", 404);
  }

  // Check duplicate branch name within the same clinic
  if (data.name) {
    const existingBranchName = await Branch.findOne({
      clinic: data.clinic,
      name: { $regex: new RegExp(`^${data.name.trim()}$`, "i") },
    });
    if (existingBranchName) {
      throw appError.createError(
        FAIL,
        "Branch with this name already exists in this clinic",
        409,
      );
    }
  }

  // Check duplicate email if provided
  if (data.email) {
    data.email = data.email.toLowerCase().trim();
    const existingEmail = await Branch.findOne({ email: data.email });
    if (existingEmail) {
      throw appError.createError(FAIL, "Branch email already exists", 409);
    }
  }

  const newBranch = new Branch(data);
  await newBranch.save();

  await newBranch.populate({
    path: "clinic",
    select: "name phone email",
  });

  return newBranch;
};

//================== GET ALL BRANCHES SERVICE

const getAllBranchesService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (query.clinic) {
    filter.clinic = query.clinic;
  }

  if (query.search) {
    filter.name = { $regex: query.search, $options: "i" };
  }

  const [branches, total] = await Promise.all([
    Branch.find(filter)
      .populate("clinic", "name phone email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Branch.countDocuments(filter),
  ]);

  return { branches, meta: buildMeta({ page, limit, total }) };
};

//================== GET BRANCH BY ID SERVICE

const getBranchByIdService = async (id) => {
  const branch = await Branch.findById(id).populate(
    "clinic",
    "name phone email",
  );

  if (!branch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  return branch;
};

//================== UPDATE BRANCH SERVICE

const updateBranchService = async (id, data) => {
  const branch = await Branch.findById(id);
  if (!branch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  const targetClinicId = data.clinic || branch.clinic;

  if (data.clinic) {
    const clinicExists = await Clinic.findOne({ _id: data.clinic, isActive: true });
    if (!clinicExists) {
      throw appError.createError(FAIL, "Clinic not found", 404);
    }
  }

  if (data.name) {
    const existingBranchName = await Branch.findOne({
      clinic: targetClinicId,
      name: { $regex: new RegExp(`^${data.name.trim()}$`, "i") },
      _id: { $ne: id },
    });

    if (existingBranchName) {
      throw appError.createError(
        FAIL,
        "Branch with this name already exists in this clinic",
        409,
      );
    }
  }

  if (data.email) {
    data.email = data.email.toLowerCase().trim();
    const existingEmail = await Branch.findOne({
      email: data.email,
      _id: { $ne: id },
    });
    if (existingEmail) {
      throw appError.createError(FAIL, "Branch email already exists", 409);
    }
  }

  const updatedBranch = await Branch.findByIdAndUpdate(
    id,
    data,
    {
      new: true,
      runValidators: true,
    },
  ).populate("clinic", "name phone email");

  return updatedBranch;
};

//================== DELETE BRANCH SERVICE (Hard Delete)

const deleteBranchService = async (id) => {
  const deletedBranch = await Branch.findByIdAndDelete(id);

  if (!deletedBranch) {
    throw appError.createError(FAIL, "Branch not found", 404);
  }

  return deletedBranch;
};

module.exports = {
  createBranchService,
  getAllBranchesService,
  getBranchByIdService,
  updateBranchService,
  deleteBranchService,
};
