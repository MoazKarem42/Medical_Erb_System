const { body, param } = require("express-validator");

//================== CREATE REMINDER VALIDATOR

const createReminderValidator = [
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

  body("type")
    .optional({ checkFalsy: true })
    .isIn(["appointment", "follow_up", "custom"])
    .withMessage("Type must be one of: appointment, follow_up, custom"),

  body("message")
    .optional()
    .isString()
    .withMessage("Message Must Be A String"),

  body("reminderDate")
    .notEmpty()
    .withMessage("Reminder Date Is Required")
    .isISO8601()
    .withMessage("Invalid Date Format For Reminder Date"),
];

//================== UPDATE REMINDER VALIDATOR

const updateReminderValidator = [
  param("id").isMongoId().withMessage("Invalid Reminder Id"),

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

  body("type")
    .optional({ checkFalsy: true })
    .isIn(["appointment", "follow_up", "custom"])
    .withMessage("Type must be one of: appointment, follow_up, custom"),

  body("message")
    .optional()
    .isString()
    .withMessage("Message Must Be A String"),

  body("reminderDate")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format For Reminder Date"),
];

//================== UPDATE REMINDER STATUS VALIDATOR

const updateReminderStatusValidator = [
  param("id").isMongoId().withMessage("Invalid Reminder Id"),
  body("status")
    .notEmpty()
    .withMessage("Status Is Required")
    .isIn(["pending", "sent", "cancelled"])
    .withMessage("Status must be one of: pending, sent, cancelled"),
];

//================== REMINDER ID VALIDATOR

const reminderIdValidator = [
  param("id").isMongoId().withMessage("Invalid Reminder Id"),
];

//================== SEND REMINDER WHATSAPP VALIDATOR

const sendReminderWhatsAppValidator = [
  param("id").isMongoId().withMessage("Invalid Reminder Id"),
  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/)
    .withMessage("Invalid phone number"),
];

module.exports = {
  createReminderValidator,
  updateReminderValidator,
  updateReminderStatusValidator,
  reminderIdValidator,
  sendReminderWhatsAppValidator,
};
