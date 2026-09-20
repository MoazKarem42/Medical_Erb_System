const express = require("express");

const {
  createPrescriptionValidator,
  updatePrescriptionValidator,
  prescriptionIdValidator,
  sendPrescriptionWhatsAppValidator,
} = require("../validators/prescription.validator");

const {
  createPrescriptionController,
  getAllPrescriptionsController,
  getPrescriptionByIdController,
  updatePrescriptionController,
  deletePrescriptionController,
  sendPrescriptionWhatsAppController,
} = require("../controller/prescription.controller");

const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, DOCTOR, SUPERADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);

router
  .route("/")
  .post(
    allowedTo(ADMIN, DOCTOR, SUPERADMIN),
    createPrescriptionValidator,
    validateMiddleware,
    createPrescriptionController,
  )
  .get(getAllPrescriptionsController);

router
  .route("/:id")
  .get(
    prescriptionIdValidator,
    validateMiddleware,
    getPrescriptionByIdController,
  )
  .patch(
    allowedTo(ADMIN, DOCTOR, SUPERADMIN),
    updatePrescriptionValidator,
    validateMiddleware,
    updatePrescriptionController,
  )
  .delete(
    allowedTo(ADMIN, DOCTOR, SUPERADMIN),
    prescriptionIdValidator,
    validateMiddleware,
    deletePrescriptionController,
  );

router.post(
  "/:id/whatsapp",
  allowedTo(ADMIN, DOCTOR, SUPERADMIN),
  sendPrescriptionWhatsAppValidator,
  validateMiddleware,
  sendPrescriptionWhatsAppController,
);

module.exports = router;
