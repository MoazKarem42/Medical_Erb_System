const { body, param } = require("express-validator");

const ROLES = ["admin", "doctor", "receptionist", "accountant", "nurse"];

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
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),
  body("password")
    .notEmpty()
    .withMessage("Password Is Required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("role")
    .notEmpty()
    .withMessage("Role Is Required")
    .isIn(ROLES)
    .withMessage("Invalid Role"),
  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),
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
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),
  body("role").optional().isIn(ROLES).withMessage("Invalid Role"),
  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),
  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive Must Be A Boolean"),
];

//================== USER ID VALIDATOR 

const userIdValidator = [
  param("id").isMongoId().withMessage("Invalid User Id"),
];

module.exports = { createUserValidator, updateUserValidator, userIdValidator };
