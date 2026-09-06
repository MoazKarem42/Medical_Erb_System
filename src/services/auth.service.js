const bcrypt = require("bcryptjs");

const User = require("../models/user.model");
const appError = require("../utils/app.error");
const generateToken = require("../utils/generate.token");
const generateOTP = require("../utils/generate.otp");
const { sendOTPEmail } = require("./email.service");
const { FAIL } = require("../utils/http.status");
const { SALT_ROUNDS } = require("../utils/constants");
const sensitiveFields = require("../utils/sensitive.fields");
const checkUserByEmail = require("../helpers/auth");

//================== LOGIN SERVICE

const loginService = async ({ email, password }) => {
  const loggedUser = await checkUserByEmail(email);

  if (!loggedUser.isActive) {
    throw appError.createError(
      FAIL,
      "This account is deactivated. Please contact support.",
      403,
    );
  }

  const matchedPassword = await bcrypt.compare(password, loggedUser.password);

  if (!matchedPassword) {
    throw appError.createError(FAIL, "Invalid email or password", 401);
  }

  loggedUser.lastLogin = new Date();
  await loggedUser.save();

  const token = generateToken(loggedUser);
  const user = sensitiveFields(loggedUser, token);

  return user;
};

//================== FORGET PASSWORD SERVICE

const forgotPasswordService = async ({ email }) => {
  const user = await checkUserByEmail(email);
  const otp = generateOTP();

  const hashedOtp = await bcrypt.hash(otp, SALT_ROUNDS);
  user.passwordResetCode = hashedOtp;
  user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);

  user.resetCodeVerified = false;
  await user.save();

  await sendOTPEmail(email, otp, user.name);

  return {
    message: "OTP Sent Successfully",
  };
};

//================== OTP SERVICE

const verifyOtpService = async ({ email, otp }) => {
  const user = await checkUserByEmail(email);

  if (!user.passwordResetCode) {
    throw appError.createError(FAIL, "No OTP Request Found", 404);
  }

  if (user.passwordResetExpires < new Date()) {
    throw appError.createError(FAIL, "Otp Has Expired", 400);
  }

  const matchedOtp = await bcrypt.compare(otp, user.passwordResetCode);

  if (!matchedOtp) {
    throw appError.createError(FAIL, "Invalid OTP", 400);
  }

  user.resetCodeVerified = true;

  await user.save();

  return {
    message: "OTP Verified Successfully",
  };
};

//================== RESET PASSWORD SERVICE

const resetPasswordService = async ({ email, password }) => {
  const user = await checkUserByEmail(email);

  if (!user.resetCodeVerified) {
    throw appError.createError(FAIL, "Please verify the OTP first", 400);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  user.password = hashedPassword;

  user.passwordChangedAt = Date.now();

  user.passwordResetCode = undefined;

  user.passwordResetExpires = undefined;

  user.resetCodeVerified = false;

  await user.save();

  return {
    message: "Password reset successfully. Try logging in now.",
  };
};

//================== CHANGE PASSWORD SERVICE (يوزر مسجل دخول بيغيّر باسورده بنفسه)

const changePasswordService = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select("+password");

  if (!user) {
    throw appError.createError(FAIL, "User not found", 404);
  }

  const matchedPassword = await bcrypt.compare(currentPassword, user.password);

  if (!matchedPassword) {
    throw appError.createError(FAIL, "Current password is incorrect", 401);
  }

  user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);
  user.passwordChangedAt = Date.now();

  await user.save();

  return {
    message: "Password changed successfully",
  };
};

module.exports = {
  loginService,
  forgotPasswordService,
  verifyOtpService,
  resetPasswordService,
  changePasswordService,
};