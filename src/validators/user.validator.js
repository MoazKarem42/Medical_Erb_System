const { body, param } = require("express-validator");
const ROLES = require("../utils/roles");

//================== CREATE USER VALIDATOR

const createUserValidator = [
  body("name")
    .notEmpty()
    .withMessage("Name Is Required")
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters")
    .isLength({ max: 50 })
    .withMessage("Name must be less than 50 characters"),
  body("email")
    .notEmpty()
    .withMessage("Email Is Required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid Email"),
  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/)
    .withMessage("Invalid phone number"),
  body("password")
    .notEmpty()
    .withMessage("Password Is Required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("role")
    .notEmpty()
    .withMessage("Role Is Required")
    .isIn(Object.values(ROLES))
    .withMessage("Invalid Role"),
  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),
  body("clinicId")
    .if((value, { req }) => req.user?.role !== "superadmin")
    .notEmpty()
    .withMessage("Clinic Id Is Required")
    .isMongoId()
    .withMessage("Invalid Clinic Id"),
];

//================== UPDATE USER VALIDATOR

const updateUserValidator = [
  param("id").isMongoId().withMessage("Invalid User Id"),
  body("name")
    .optional()
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters")
    .isLength({ max: 50 })
    .withMessage("Name must be less than 50 characters"),
  body("email")
    .optional()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid Email"),
  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/)
    .withMessage("Invalid phone number"),
  body("role")
    .optional()
    .isIn(Object.values(ROLES))
    .withMessage("Invalid Role"),
  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),
  body("clinicId")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Clinic Id"),
  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive Must Be A Boolean"),
];

//================== USER ID VALIDATOR

const userIdValidator = [
  param("id").isMongoId().withMessage("Invalid User Id"),
];

//================== CHANGE USER PASSWORD VALIDATOR

const changeUserPasswordValidator = [
  param("id").isMongoId().withMessage("Invalid User Id"),
  body("password")
    .optional()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("newPassword")
    .optional()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body().custom((value, { req }) => {
    const password = req.body.password || req.body.newPassword;
    if (!password || (typeof password === "string" && !password.trim())) {
      throw new Error("Password Is Required");
    }
    return true;
  }),
];

module.exports = {
  createUserValidator,
  updateUserValidator,
  userIdValidator,
  changeUserPasswordValidator,
};
