const express = require("express");

const {
  createPatientValidator,
  updatePatientValidator,
  patientIdValidator,
} = require("../validators/patient.validator");

const {
  createPatientController,
  getAllPatientsController,
  getPatientByIdController,
  updatePatientController,
  deletePatientController,
} = require("../controller/patient.controller");

const upload = require("../middlewares/upload.middleware");
const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, RECEPTIONIST, DOCTOR } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);

router
  .route("/")
  .post(
    allowedTo(ADMIN, RECEPTIONIST, DOCTOR),
    upload.single("photo"),
    createPatientValidator,
    validateMiddleware,
    createPatientController,
  )
  .get(getAllPatientsController);

router
  .route("/:id")
  .get(patientIdValidator, validateMiddleware, getPatientByIdController)
  .patch(
    allowedTo(ADMIN, RECEPTIONIST, DOCTOR),
    upload.single("photo"),
    updatePatientValidator,
    validateMiddleware,
    updatePatientController,
  )
  .delete(
    allowedTo(ADMIN, RECEPTIONIST),
    patientIdValidator,
    validateMiddleware,
    deletePatientController,
  );

module.exports = router;
