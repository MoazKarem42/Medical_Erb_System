const { body, param } = require("express-validator");

const PAYMENT_METHODS = ["cash", "card", "bank_transfer", "online"];

//================== CREATE PAYMENT VALIDATOR

const createPaymentValidator = [
  body("invoice")
    .notEmpty()
    .withMessage("Invoice Is Required")
    .isMongoId()
    .withMessage("Invalid Invoice Id"),

  body("patient")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Patient Id"),

  body("amount")
    .notEmpty()
    .withMessage("Amount Is Required")
    .isFloat({ min: 1 })
    .withMessage("Amount Must Be At Least 1"),

  body("paymentMethod")
    .optional()
    .isIn(PAYMENT_METHODS)
    .withMessage("Invalid Payment Method"),

  body("notes")
    .optional()
    .isString()
    .withMessage("Notes Must Be A String"),

  body("paymentDate")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Payment Date Format"),
];

//================== UPDATE PAYMENT VALIDATOR

const updatePaymentValidator = [
  param("id").isMongoId().withMessage("Invalid Payment Id"),

  body("invoice")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Invoice Id"),

  body("patient")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Patient Id"),

  body("amount")
    .optional()
    .isFloat({ min: 1 })
    .withMessage("Amount Must Be At Least 1"),

  body("paymentMethod")
    .optional()
    .isIn(PAYMENT_METHODS)
    .withMessage("Invalid Payment Method"),

  body("notes")
    .optional()
    .isString()
    .withMessage("Notes Must Be A String"),

  body("paymentDate")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Payment Date Format"),
];

//================== PAYMENT ID VALIDATOR

const paymentIdValidator = [
  param("id").isMongoId().withMessage("Invalid Payment Id"),
];

module.exports = {
  createPaymentValidator,
  updatePaymentValidator,
  paymentIdValidator,
};
