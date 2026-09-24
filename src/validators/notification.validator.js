const { query, param, body } = require("express-validator");

//================== GET NOTIFICATIONS VALIDATOR

const getNotificationsValidator = [
  query("page")
    .optional({ checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage("Page must be at least 1"),

  query("limit")
    .optional({ checkFalsy: true })
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  query("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),

  query("type")
    .optional({ checkFalsy: true })
    .isIn([
      "appointment_created",
      "appointment_status_changed",
      "invoice_created",
      "payment_received",
    ])
    .withMessage(
      "Type must be one of: appointment_created, appointment_status_changed, invoice_created, payment_received"
    ),

  query("isRead")
    .optional({ checkFalsy: true })
    .isBoolean()
    .withMessage("isRead must be a boolean (true or false)"),
];

//================== NOTIFICATION ID VALIDATOR

const notificationIdValidator = [
  param("id").isMongoId().withMessage("Invalid Notification Id"),
];

//================== MARK ALL AS READ VALIDATOR

const markAllAsReadValidator = [
  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),

  query("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),
];

module.exports = {
  getNotificationsValidator,
  notificationIdValidator,
  markAllAsReadValidator,
};
