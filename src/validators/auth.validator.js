const { body } = require("express-validator");

//================== LOGIN VALIDATOR

const loginValidator = [
    body("email")
        .notEmpty()
        .withMessage("Email Is Required")
        .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
        .withMessage("Invalid Email"),
    body("password")
        .notEmpty()
        .withMessage("Password Is Required")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters"),
];

//================== FORGET PASSWORD VALIDATOR

const forgetPasswordValidator = [
    body("email")
        .notEmpty()
        .withMessage("Email Is Required")
        .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
        .withMessage("Invalid Email"),
];

//================== OTP VALIDATOR

const otpValidator = [
    body("email")
        .notEmpty()
        .withMessage("Email Is Required")
        .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
        .withMessage("Invalid Email"),
    body("otp").notEmpty().withMessage("Otp Is Required"),
];

//================== RESET PASSWORD VALIDATOR

const resetPasswordValidator = [
    body("email")
        .notEmpty()
        .withMessage("Email Is Required")
        .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
        .withMessage("Invalid Email"),
    body("password")
        .notEmpty()
        .withMessage("Password Is Required")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters"),
];

//================== CHANGE PASSWORD VALIDATOR

const changePasswordValidator = [
    body("currentPassword").notEmpty().withMessage("Current Password Is Required"),
    body("newPassword")
        .notEmpty()
        .withMessage("New Password Is Required")
        .isLength({ min: 6 })
        .withMessage("New password must be at least 6 characters"),
];

module.exports = {
    loginValidator,
    forgetPasswordValidator,
    otpValidator,
    resetPasswordValidator,
    changePasswordValidator,
};