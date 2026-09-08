const { body, param } = require("express-validator");

const APPOINTMENT_TYPES = [
  "consultation",
  "follow_up",
  "treatment",
  "procedure",
  "emergency",
  "other",
];

const APPOINTMENT_STATUSES = [
  "scheduled",
  "confirmed",
  "checked_in",
  "in_progress",
  "completed",
  "cancelled",
  "no_show",
];

//================== CREATE APPOINTMENT VALIDATOR

const createAppointmentValidator = [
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

  body("room")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Room Id"),

  body("date")
    .notEmpty()
    .withMessage("Appointment Date Is Required")
    .isISO8601()
    .withMessage("Invalid Date Format For Appointment Date"),

  body("startTime")
    .notEmpty()
    .withMessage("Start Time Is Required")
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("startTime Must Be In HH:mm Format"),

  body("endTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("endTime Must Be In HH:mm Format"),

  body("duration")
    .optional()
    .isInt({ min: 5 })
    .withMessage("Duration Must Be At Least 5 Minutes"),

  body("type")
    .optional()
    .isIn(APPOINTMENT_TYPES)
    .withMessage("Invalid Appointment Type"),

  body("status")
    .optional()
    .isIn(APPOINTMENT_STATUSES)
    .withMessage("Invalid Appointment Status"),

  body("fee")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Fee Can Not Be Negative"),

  body("reason")
    .optional()
    .isString()
    .withMessage("Reason Must Be A String"),

  body("notes")
    .optional()
    .isString()
    .withMessage("Notes Must Be A String"),
];

//================== UPDATE APPOINTMENT VALIDATOR

const updateAppointmentValidator = [
  param("id").isMongoId().withMessage("Invalid Appointment Id"),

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

  body("room")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Room Id"),

  body("date")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format For Appointment Date"),

  body("startTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("startTime Must Be In HH:mm Format"),

  body("endTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("endTime Must Be In HH:mm Format"),

  body("duration")
    .optional()
    .isInt({ min: 5 })
    .withMessage("Duration Must Be At Least 5 Minutes"),

  body("type")
    .optional()
    .isIn(APPOINTMENT_TYPES)
    .withMessage("Invalid Appointment Type"),

  body("status")
    .optional()
    .isIn(APPOINTMENT_STATUSES)
    .withMessage("Invalid Appointment Status"),

  body("fee")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Fee Can Not Be Negative"),

  body("reason")
    .optional()
    .isString()
    .withMessage("Reason Must Be A String"),

  body("notes")
    .optional()
    .isString()
    .withMessage("Notes Must Be A String"),
];

//================== APPOINTMENT ID VALIDATOR

const appointmentIdValidator = [
  param("id").isMongoId().withMessage("Invalid Appointment Id"),
];

module.exports = {
  createAppointmentValidator,
  updateAppointmentValidator,
  appointmentIdValidator,
};
