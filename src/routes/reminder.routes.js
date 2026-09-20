const express = require("express");

const {
  createReminderValidator,
  updateReminderValidator,
  updateReminderStatusValidator,
  reminderIdValidator,
  sendReminderWhatsAppValidator,
} = require("../validators/reminder.validator");

const {
  createReminderController,
  getAllRemindersController,
  getDueRemindersController,
  getReminderByIdController,
  updateReminderController,
  updateReminderStatusController,
  deleteReminderController,
  sendReminderWhatsAppController,
} = require("../controller/reminder.controller");

const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, DOCTOR, RECEPTIONIST } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);

router
  .route("/")
  .post(
    allowedTo(ADMIN, DOCTOR, RECEPTIONIST),
    createReminderValidator,
    validateMiddleware,
    createReminderController
  )
  .get(getAllRemindersController);

// IMPORTANT: Must be registered before /:id
router.get("/due", getDueRemindersController);

router
  .route("/:id")
  .get(
    reminderIdValidator,
    validateMiddleware,
    getReminderByIdController
  )
  .patch(
    allowedTo(ADMIN, DOCTOR, RECEPTIONIST),
    updateReminderValidator,
    validateMiddleware,
    updateReminderController
  )
  .delete(
    allowedTo(ADMIN, RECEPTIONIST),
    reminderIdValidator,
    validateMiddleware,
    deleteReminderController
  );

router.patch(
  "/:id/status",
  allowedTo(ADMIN, DOCTOR, RECEPTIONIST),
  updateReminderStatusValidator,
  validateMiddleware,
  updateReminderStatusController
);

router.post(
  "/:id/whatsapp",
  allowedTo(ADMIN, DOCTOR, RECEPTIONIST),
  sendReminderWhatsAppValidator,
  validateMiddleware,
  sendReminderWhatsAppController
);

module.exports = router;
