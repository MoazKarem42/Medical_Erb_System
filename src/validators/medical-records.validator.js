const { body, param } = require("express-validator");

//================== CREATE MEDICAL RECORD VALIDATOR

const createMedicalRecordValidator = [
  body("clinicId")
    .notEmpty()
    .withMessage("Clinic Is Required")
    .isMongoId()
    .withMessage("Invalid Clinic Id"),

  body("patient")
    .notEmpty()
    .withMessage("Patient Is Required")
    .isMongoId()
    .withMessage("Invalid Patient Id"),

  body("doctor")
    .notEmpty()
    .withMessage("Doctor Is Required")
    .isMongoId()
    .withMessage("Invalid Doctor Id"),

  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),

  body("appointment")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Appointment Id"),

  body("title")
    .optional()
    .isString()
    .withMessage("Title Must Be A String")
    .isLength({ max: 150 })
    .withMessage("Title Must Be Less Than 150 Char"),

  body("note")
    .optional()
    .isString()
    .withMessage("Note Must Be A String"),

  body("diagnosis")
    .optional()
    .isString()
    .withMessage("Diagnosis Must Be A String"),

  body("visitDate")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format For Visit Date"),

  body("isPrinted")
    .optional()
    .isBoolean()
    .withMessage("isPrinted Must Be A Boolean"),
];

//================== UPDATE MEDICAL RECORD VALIDATOR

const updateMedicalRecordValidator = [
  param("id").isMongoId().withMessage("Invalid Medical Record Id"),

  body("clinicId")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Clinic Id"),

  body("patient")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Patient Id"),

  body("doctor")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Doctor Id"),

  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),

  body("appointment")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Appointment Id"),

  body("title")
    .optional()
    .isString()
    .withMessage("Title Must Be A String")
    .isLength({ max: 150 })
    .withMessage("Title Must Be Less Than 150 Char"),

  body("note")
    .optional()
    .isString()
    .withMessage("Note Must Be A String"),

  body("diagnosis")
    .optional()
    .isString()
    .withMessage("Diagnosis Must Be A String"),

  body("visitDate")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format For Visit Date"),

  body("isPrinted")
    .optional()
    .isBoolean()
    .withMessage("isPrinted Must Be A Boolean"),
];

//================== MEDICAL RECORD ID VALIDATOR

const medicalRecordIdValidator = [
  param("id").isMongoId().withMessage("Invalid Medical Record Id"),
];

//================== ATTACHMENT ID VALIDATOR

const attachmentIdValidator = [
  param("id").isMongoId().withMessage("Invalid Medical Record Id"),
  param("attachmentId").isMongoId().withMessage("Invalid Attachment Id"),
];

module.exports = {
  createMedicalRecordValidator,
  updateMedicalRecordValidator,
  medicalRecordIdValidator,
  attachmentIdValidator,
};
