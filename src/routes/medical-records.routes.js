const express = require("express");

const {
  createMedicalRecordValidator,
  updateMedicalRecordValidator,
  medicalRecordIdValidator,
  attachmentIdValidator,
} = require("../validators/medical-records.validator");

const {
  createMedicalRecordController,
  getAllMedicalRecordsController,
  getMedicalRecordByIdController,
  updateMedicalRecordController,
  deleteMedicalRecordController,
  restoreMedicalRecordController,
  deleteAttachmentController,
} = require("../controller/medical-records.controller");

const upload = require("../middlewares/upload.middleware");
const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, DOCTOR, NURSE, RECEPTIONIST, SUPERADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);

router
  .route("/")
  .post(
    allowedTo(ADMIN, DOCTOR, SUPERADMIN),
    upload.array("attachments", 10),
    createMedicalRecordValidator,
    validateMiddleware,
    createMedicalRecordController
  )
  .get(
    allowedTo(ADMIN, DOCTOR, NURSE, RECEPTIONIST, SUPERADMIN),
    getAllMedicalRecordsController
  );

router
  .route("/:id")
  .get(
    allowedTo(ADMIN, DOCTOR, NURSE, RECEPTIONIST, SUPERADMIN),
    medicalRecordIdValidator,
    validateMiddleware,
    getMedicalRecordByIdController
  )
  .patch(
    allowedTo(ADMIN, DOCTOR, SUPERADMIN),
    upload.array("attachments", 10),
    updateMedicalRecordValidator,
    validateMiddleware,
    updateMedicalRecordController
  )
  .delete(
    allowedTo(ADMIN, DOCTOR, SUPERADMIN),
    medicalRecordIdValidator,
    validateMiddleware,
    deleteMedicalRecordController
  );

router.patch(
  "/:id/restore",
  allowedTo(ADMIN, DOCTOR, SUPERADMIN),
  medicalRecordIdValidator,
  validateMiddleware,
  restoreMedicalRecordController
);

router.delete(
  "/:id/attachments/:attachmentId",
  allowedTo(ADMIN, DOCTOR, SUPERADMIN),
  attachmentIdValidator,
  validateMiddleware,
  deleteAttachmentController
);

module.exports = router;
