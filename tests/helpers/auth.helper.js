const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../../src/models/user.model");
const generateToken = require("../../src/utils/generate.token");
const ROLES = require("../../src/utils/roles");
const { SALT_ROUNDS } = require("../../src/utils/constants");

const createTestUser = async (overrides = {}) => {
  const uniqueId = new mongoose.Types.ObjectId().toString().slice(-6);
  const plainPassword = overrides.password || "Password123!";
  const role = overrides.role || ROLES.ADMIN;

  const hashedPassword = await bcrypt.hash(plainPassword, SALT_ROUNDS);

  // Non-superadmin users require clinicId
  let clinicId = overrides.clinicId;
  if (role !== ROLES.SUPERADMIN && clinicId === undefined) {
    clinicId = new mongoose.Types.ObjectId();
  }

  const userData = {
    name: overrides.name || `Test User ${uniqueId}`,
    email: overrides.email || `test.user.${uniqueId}@example.com`.toLowerCase(),
    password: hashedPassword,
    role,
    clinicId: clinicId || null,
    phone: overrides.phone || "01012345678",
    isActive: overrides.isActive !== undefined ? overrides.isActive : true,
    ...overrides,
    // Ensure password is the hashed one
    password: hashedPassword,
  };

  const user = await User.create(userData);

  return {
    user,
    plainPassword,
  };
};

const getAuthToken = (user) => {
  return generateToken(user);
};

const createAuthenticatedUser = async (overrides = {}) => {
  const { user, plainPassword } = await createTestUser(overrides);
  const token = getAuthToken(user);

  return {
    user,
    token,
    plainPassword,
  };
};

module.exports = {
  createTestUser,
  createAuthenticatedUser,
  getAuthToken,
  ROLES,
};
