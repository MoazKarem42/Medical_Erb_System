const bcrypt = require("bcryptjs");

const User = require("../models/user.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { SALT_ROUNDS } = require("../utils/constants");
const sensitiveFields = require("../utils/sensitive.fields");
const { getPagination, buildMeta } = require("../helpers/pagination");

const withClinic = (clinicId) => (clinicId ? { clinicId } : {});

//================== CREATE USER SERVICE

const createUserService = async ({
  clinicId,
  name,
  email,
  phone,
  password,
  role,
  branch,
}) => {
  const isOldUser = await User.findOne({ email: email.toLowerCase() });

  if (isOldUser) {
    throw appError.createError(FAIL, "Email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const newUser = new User({
    clinicId: clinicId || null,
    name,
    email: email.toLowerCase(),
    phone,
    password: hashedPassword,
    role,
    branch: branch || null,
  });

  await newUser.save();

  return sensitiveFields(newUser);
};

//================== GET ALL USERS SERVICE

const getAllUsersService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = query.clinicId ? { clinicId: query.clinicId } : {};

  if (query.role) filter.role = query.role;
  if (query.branch) filter.branch = query.branch;
  if (typeof query.isActive !== "undefined") {
    filter.isActive = query.isActive === "true" || query.isActive === true;
  }
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: "i" } },
      { email: { $regex: query.search, $options: "i" } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return { users, meta: buildMeta({ page, limit, total }) };
};

//================== GET USER BY ID SERVICE

const getUserByIdService = async (id, clinicId) => {
  // لو clinicId = null (superadmin) بيدور بالـ _id بس
  const user = await User.findOne({ _id: id, ...withClinic(clinicId) });

  if (!user) {
    throw appError.createError(FAIL, "User not found", 404);
  }

  return user;
};

//================== UPDATE USER SERVICE

const updateUserService = async (id, clinicId, data) => {
  if (data.email) data.email = data.email.toLowerCase();

  delete data.password;

  // لو clinicId = null (superadmin) بيعمل update بالـ _id بس
  const updatedUser = await User.findOneAndUpdate(
    { _id: id, ...withClinic(clinicId) },
    data,
    { new: true, runValidators: true },
  );

  if (!updatedUser) {
    throw appError.createError(FAIL, "User not found", 404);
  }

  return updatedUser;
};

//================== DELETE USER SERVICE (Hard Delete)

const deleteUserService = async (id, clinicId) => {
  const deletedUser = await User.findOneAndDelete({
    _id: id,
    ...withClinic(clinicId),
  });

  if (!deletedUser) {
    throw appError.createError(FAIL, "User not found", 404);
  }

  return { message: "User Deleted Successfully" };
};

//================== DEACTIVATE USER SERVICE

const deactivateUserService = async (id, clinicId) => {
  const user = await User.findOneAndUpdate(
    { _id: id, ...withClinic(clinicId) },
    { isActive: false },
    { new: true },
  );

  if (!user) {
    throw appError.createError(FAIL, "User not found", 404);
  }

  return { message: "User Deactivated Successfully" };
};

//================== REACTIVATE USER SERVICE

const reactivateUserService = async (id, clinicId) => {
  const user = await User.findOneAndUpdate(
    { _id: id, ...withClinic(clinicId) },
    { isActive: true },
    { new: true },
  );

  if (!user) {
    throw appError.createError(FAIL, "User not found", 404);
  }

  return { message: "User Reactivated Successfully" };
};

//================== CHANGE USER PASSWORD SERVICE

const changeUserPasswordService = async (id, clinicId, password) => {
  const user = await User.findOne({ _id: id, ...withClinic(clinicId) });

  if (!user) {
    throw appError.createError(FAIL, "User not found", 404);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  user.password = hashedPassword;
  user.passwordChangedAt = Date.now();

  await user.save();

  return { message: "Password changed successfully" };
};

module.exports = {
  createUserService,
  getAllUsersService,
  getUserByIdService,
  updateUserService,
  deleteUserService,
  deactivateUserService,
  reactivateUserService,
  changeUserPasswordService,
};
