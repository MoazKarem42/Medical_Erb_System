const { body, param } = require("express-validator");

const INVOICE_STATUSES = ["unpaid", "partially_paid", "paid"];

//================== CREATE INVOICE VALIDATOR

const createInvoiceValidator = [
  body("patient")
    .notEmpty()
    .withMessage("Patient Is Required")
    .isMongoId()
    .withMessage("Invalid Patient Id"),

  body("doctor")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Doctor Id"),

  body("branch")
    .notEmpty()
    .withMessage("Branch Is Required")
    .isMongoId()
    .withMessage("Invalid Branch Id"),

  body("appointment")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Appointment Id"),

  body("service")
    .notEmpty()
    .withMessage("Service Is Required")
    .isMongoId()
    .withMessage("Invalid Service Id"),

  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price Can Not Be Negative"),

  body("discount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Discount Can Not Be Negative"),

  body("paidAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Paid Amount Can Not Be Negative"),

  body("status")
    .optional()
    .isIn(INVOICE_STATUSES)
    .withMessage("Invalid Invoice Status"),

  body("notes")
    .optional()
    .isString()
    .withMessage("Notes Must Be A String"),

  body("issueDate")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Issue Date Format"),
];

//================== UPDATE INVOICE VALIDATOR

const updateInvoiceValidator = [
  param("id").isMongoId().withMessage("Invalid Invoice Id"),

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

  body("service")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Service Id"),

  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price Can Not Be Negative"),

  body("discount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Discount Can Not Be Negative"),

  body("paidAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Paid Amount Can Not Be Negative"),

  body("status")
    .optional()
    .isIn(INVOICE_STATUSES)
    .withMessage("Invalid Invoice Status"),

  body("notes")
    .optional()
    .isString()
    .withMessage("Notes Must Be A String"),

  body("issueDate")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Issue Date Format"),
];

//================== INVOICE ID VALIDATOR

const invoiceIdValidator = [
  param("id").isMongoId().withMessage("Invalid Invoice Id"),
];

module.exports = {
  createInvoiceValidator,
  updateInvoiceValidator,
  invoiceIdValidator,
};
