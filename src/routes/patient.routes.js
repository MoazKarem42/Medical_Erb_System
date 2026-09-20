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
  getPatientStatementController,
} = require("../controller/patient.controller");

const upload = require("../middlewares/upload.middleware");
const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, RECEPTIONIST, DOCTOR, ACCOUNTANT, SUPERADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);

router
  .route("/")
  .post(
    allowedTo(ADMIN, RECEPTIONIST, DOCTOR, SUPERADMIN),
    upload.single("photo"),
    createPatientValidator,
    validateMiddleware,
    createPatientController,
  )
  .get(getAllPatientsController);

router
  .route("/:id/statement")
  .get(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN),
    patientIdValidator,
    validateMiddleware,
    getPatientStatementController,
  );

router
  .route("/:id")
  .get(patientIdValidator, validateMiddleware, getPatientByIdController)
  .patch(
    allowedTo(ADMIN, RECEPTIONIST, DOCTOR, SUPERADMIN),
    upload.single("photo"),
    updatePatientValidator,
    validateMiddleware,
    updatePatientController,
  )
  .delete(
    allowedTo(ADMIN, RECEPTIONIST, SUPERADMIN),
    patientIdValidator,
    validateMiddleware,
    deletePatientController,
  );

module.exports = router;
