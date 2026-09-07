const { body, param } = require("express-validator");

const GENDERS = ["male", "female"];
const MARITAL_STATUSES = ["single", "married"];

//================== CREATE PATIENT VALIDATOR

const createPatientValidator = [
  body("name")
    .notEmpty()
    .withMessage("Patient Name Is Required")
    .isLength({ min: 2 })
    .withMessage("Name Must Be 2 Char At least")
    .isLength({ max: 100 })
    .withMessage("Name Must Be Less Than 100 Char"),

  body("phone")
    .notEmpty()
    .withMessage("Phone Is Required")
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),

  body("email")
    .optional({ checkFalsy: true })
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Please Provide A Valid Email"),

  body("gender")
    .optional({ checkFalsy: true })
    .isIn(GENDERS)
    .withMessage("Invalid Gender"),

  body("dateOfBirth")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format For dateOfBirth"),

  body("maritalStatus")
    .optional({ checkFalsy: true })
    .isIn(MARITAL_STATUSES)
    .withMessage("Invalid Marital Status"),

  body("nationalId")
    .optional({ checkFalsy: true })
    .matches(/^\d{14}$/)
    .withMessage("National ID Must Be Exactly 14 Digits"),

  body("address")
    .optional()
    .isString()
    .withMessage("Address Must Be A String"),

  body("photo")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Photo Must Be A String"),

  body("notes")
    .optional()
    .isString()
    .withMessage("Notes Must Be A String"),

  body("branch")
    .notEmpty()
    .withMessage("Branch Is Required")
    .isMongoId()
    .withMessage("Invalid Branch Id"),
];

//================== UPDATE PATIENT VALIDATOR

const updatePatientValidator = [
  param("id").isMongoId().withMessage("Invalid Patient Id"),

  body("name")
    .optional()
    .isLength({ min: 2 })
    .withMessage("Name Must Be 2 Char At least")
    .isLength({ max: 100 })
    .withMessage("Name Must Be Less Than 100 Char"),

  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),

  body("email")
    .optional({ checkFalsy: true })
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Please Provide A Valid Email"),

  body("gender")
    .optional({ checkFalsy: true })
    .isIn(GENDERS)
    .withMessage("Invalid Gender"),

  body("dateOfBirth")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format For dateOfBirth"),

  body("maritalStatus")
    .optional({ checkFalsy: true })
    .isIn(MARITAL_STATUSES)
    .withMessage("Invalid Marital Status"),

  body("nationalId")
    .optional({ checkFalsy: true })
    .matches(/^\d{14}$/)
    .withMessage("National ID Must Be Exactly 14 Digits"),

  body("address")
    .optional()
    .isString()
    .withMessage("Address Must Be A String"),

  body("photo")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Photo Must Be A String"),

  body("notes")
    .optional()
    .isString()
    .withMessage("Notes Must Be A String"),

  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),
];

//================== PATIENT ID VALIDATOR

const patientIdValidator = [
  param("id").isMongoId().withMessage("Invalid Patient Id"),
];

module.exports = {
  createPatientValidator,
  updatePatientValidator,
  patientIdValidator,
};
