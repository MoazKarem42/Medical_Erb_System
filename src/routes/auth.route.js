const express = require("express");

const {
  loginValidator,
  forgetPasswordValidator,
  otpValidator,
  resetPasswordValidator,
  changePasswordValidator,
} = require("../validators/auth.validator");

const {
  loginController,
  meController,
  forgetPasswordController,
  otpController,
  resetPasswordController,
  changePasswordController,
} = require("../controller/auth.controller");

const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");

const router = express.Router();

router.route("/login").post(loginValidator, validateMiddleware, loginController);

router.route("/me").get(authenticate, meController);

router
  .route("/forget-password")
  .post(forgetPasswordValidator, validateMiddleware, forgetPasswordController);

router.route("/verify-otp").post(otpValidator, validateMiddleware, otpController);

router
  .route("/reset-password")
  .post(resetPasswordValidator, validateMiddleware, resetPasswordController);

router
  .route("/change-password")
  .patch(authenticate, changePasswordValidator, validateMiddleware, changePasswordController);

module.exports = router;