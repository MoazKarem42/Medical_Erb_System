const { body, param } = require("express-validator");

//================== CREATE CLINIC VALIDATOR

const createClinicValidator = [
  body("name")
    .notEmpty()
    .withMessage("Clinic Name Is Required")
    .isLength({ min: 2 })
    .withMessage("Clinic Name Must Be 2 Char At least")
    .isLength({ max: 100 })
    .withMessage("Clinic Name Must Be Less Than 100 Char"),

  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),

  body("email")
    .optional({ checkFalsy: true })
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Please Provide A Valid Email"),

  body("taxNumber")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Tax Number Must Be A String"),

  body("logo")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Logo Must Be A String"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive Must Be A Boolean"),
];

//================== UPDATE CLINIC VALIDATOR

const updateClinicValidator = [
  param("id").isMongoId().withMessage("Invalid Clinic Id"),

  body("name")
    .optional()
    .isLength({ min: 2 })
    .withMessage("Clinic Name Must Be 2 Char At least")
    .isLength({ max: 100 })
    .withMessage("Clinic Name Must Be Less Than 100 Char"),

  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),

  body("email")
    .optional({ checkFalsy: true })
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Please Provide A Valid Email"),

  body("taxNumber")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Tax Number Must Be A String"),

  body("logo")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Logo Must Be A String"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive Must Be A Boolean"),
];

//================== CLINIC ID VALIDATOR

const clinicIdValidator = [
  param("id").isMongoId().withMessage("Invalid Clinic Id"),
];

module.exports = {
  createClinicValidator,
  updateClinicValidator,
  clinicIdValidator,
};
