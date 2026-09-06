const { body, param } = require("express-validator");

const DAYS = [
  "saturday",
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
];

const GENDERS = ["male", "female"];

//================== CREATE DOCTOR VALIDATOR

const createDoctorValidator = [
  body("name")
    .notEmpty()
    .withMessage("Doctor Name Is Required")
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters")
    .isLength({ max: 100 })
    .withMessage("Name must be less than 100 characters"),

  body("branch")
    .notEmpty()
    .withMessage("Branch Is Required")
    .isMongoId()
    .withMessage("Invalid Branch Id"),

  body("specialty")
    .notEmpty()
    .withMessage("Specialty Is Required")
    .isString()
    .withMessage("Specialty Must Be A String"),

  body("email")
    .optional({ checkFalsy: true })
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid Email"),

  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),

  body("qualification")
    .optional()
    .isString()
    .withMessage("Qualification Must Be A String"),

  body("licenseNumber")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("License Number Must Be A String"),

  body("gender")
    .optional({ checkFalsy: true })
    .isIn(GENDERS)
    .withMessage("Invalid Gender (must be male or female)"),

  body("dateOfBirth")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format For dateOfBirth"),

  body("address")
    .optional()
    .isString()
    .withMessage("Address Must Be A String"),

  body("bio")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Bio must be less than 1000 characters"),

  body("consultationFee")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Consultation Fee Can Not Be Negative"),

  body("followUpFee")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Follow Up Fee Can Not Be Negative"),

  body("workStartTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("workStartTime Must Be In HH:mm Format"),

  body("workEndTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("workEndTime Must Be In HH:mm Format"),

  body("workingDays")
    .optional()
    .isArray()
    .withMessage("workingDays Must Be An Array"),

  body("workingDays.*")
    .optional()
    .isIn(DAYS)
    .withMessage("Invalid Working Day"),

  body("user")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid User Id"),

  body("password")
    .optional({ checkFalsy: true })
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive Must Be A Boolean"),
];

//================== UPDATE DOCTOR VALIDATOR

const updateDoctorValidator = [
  param("id").isMongoId().withMessage("Invalid Doctor Id"),

  body("name")
    .optional()
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters")
    .isLength({ max: 100 })
    .withMessage("Name must be less than 100 characters"),

  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),

  body("specialty")
    .optional()
    .isString()
    .withMessage("Specialty Must Be A String"),

  body("email")
    .optional({ checkFalsy: true })
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid Email"),

  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),

  body("qualification")
    .optional()
    .isString()
    .withMessage("Qualification Must Be A String"),

  body("licenseNumber")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("License Number Must Be A String"),

  body("gender")
    .optional({ checkFalsy: true })
    .isIn(GENDERS)
    .withMessage("Invalid Gender (must be male or female)"),

  body("dateOfBirth")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format For dateOfBirth"),

  body("address")
    .optional()
    .isString()
    .withMessage("Address Must Be A String"),

  body("bio")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Bio must be less than 1000 characters"),

  body("consultationFee")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Consultation Fee Can Not Be Negative"),

  body("followUpFee")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Follow Up Fee Can Not Be Negative"),

  body("workStartTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("workStartTime Must Be In HH:mm Format"),

  body("workEndTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("workEndTime Must Be In HH:mm Format"),

  body("workingDays")
    .optional()
    .isArray()
    .withMessage("workingDays Must Be An Array"),

  body("workingDays.*")
    .optional()
    .isIn(DAYS)
    .withMessage("Invalid Working Day"),

  body("user")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid User Id"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive Must Be A Boolean"),
];

//================== DOCTOR ID VALIDATOR

const doctorIdValidator = [
  param("id").isMongoId().withMessage("Invalid Doctor Id"),
];

module.exports = {
  createDoctorValidator,
  updateDoctorValidator,
  doctorIdValidator,
};
