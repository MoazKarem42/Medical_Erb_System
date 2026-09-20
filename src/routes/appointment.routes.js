const express = require("express");

const {
  createAppointmentValidator,
  updateAppointmentValidator,
  appointmentIdValidator,
} = require("../validators/appointment.validator");

const {
  createAppointmentController,
  getAllAppointmentsController,
  getAppointmentByIdController,
  updateAppointmentController,
  deleteAppointmentController,
} = require("../controller/appointment.controller");

const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, RECEPTIONIST, DOCTOR, SUPERADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);

router
  .route("/")
  .post(
    allowedTo(ADMIN, RECEPTIONIST, DOCTOR, SUPERADMIN),
    createAppointmentValidator,
    validateMiddleware,
    createAppointmentController,
  )
  .get(getAllAppointmentsController);

router
  .route("/:id")
  .get(appointmentIdValidator, validateMiddleware, getAppointmentByIdController)
  .patch(
    allowedTo(ADMIN, RECEPTIONIST, DOCTOR, SUPERADMIN),
    updateAppointmentValidator,
    validateMiddleware,
    updateAppointmentController,
  )
  .delete(
    allowedTo(ADMIN, RECEPTIONIST, SUPERADMIN),
    appointmentIdValidator,
    validateMiddleware,
    deleteAppointmentController,
  );

module.exports = router;
