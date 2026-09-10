const { body, param } = require("express-validator");

//================== CREATE PRESCRIPTION VALIDATOR

const createPrescriptionValidator = [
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
    .notEmpty()
    .withMessage("Branch Is Required")
    .isMongoId()
    .withMessage("Invalid Branch Id"),

  body("prescriptionDate")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format For Prescription Date"),

  body("medicines")
    .isArray({ min: 1 })
    .withMessage("Prescription Must Contain At Least One Medicine"),

  body("medicines.*.medicineName")
    .notEmpty()
    .withMessage("Medicine Name Is Required")
    .isString()
    .withMessage("Medicine Name Must Be A String"),

  body("medicines.*.timesPerDay")
    .notEmpty()
    .withMessage("Times Per Day Is Required")
    .isInt({ min: 1 })
    .withMessage("Times Per Day Must Be At Least 1"),
];

//================== UPDATE PRESCRIPTION VALIDATOR

const updatePrescriptionValidator = [
  param("id").isMongoId().withMessage("Invalid Prescription Id"),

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

  body("prescriptionDate")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format For Prescription Date"),

  body("medicines")
    .optional()
    .isArray({ min: 1 })
    .withMessage("Prescription Must Contain At Least One Medicine"),

  body("medicines.*.medicineName")
    .optional()
    .notEmpty()
    .withMessage("Medicine Name Is Required")
    .isString()
    .withMessage("Medicine Name Must Be A String"),

  body("medicines.*.timesPerDay")
    .optional()
    .notEmpty()
    .withMessage("Times Per Day Is Required")
    .isInt({ min: 1 })
    .withMessage("Times Per Day Must Be At Least 1"),
];

//================== PRESCRIPTION ID VALIDATOR

const prescriptionIdValidator = [
  param("id").isMongoId().withMessage("Invalid Prescription Id"),
];

//================== SEND PRESCRIPTION WHATSAPP VALIDATOR

const sendPrescriptionWhatsAppValidator = [
  param("id").isMongoId().withMessage("Invalid Prescription Id"),
  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/)
    .withMessage("Invalid phone number"),
];

module.exports = {
  createPrescriptionValidator,
  updatePrescriptionValidator,
  prescriptionIdValidator,
  sendPrescriptionWhatsAppValidator,
};

