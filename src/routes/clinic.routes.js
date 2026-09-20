const express = require("express");

const {
  createClinicValidator,
  updateClinicValidator,
  clinicIdValidator,
} = require("../validators/clinic.validator");

const {
  createClinicController,
  getAllClinicsController,
  getClinicByIdController,
  updateClinicController,
  deleteClinicController,
} = require("../controller/clinic.controller");

const upload = require("../middlewares/upload.middleware");
const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, SUPERADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);

router
  .route("/")
  .post(
    allowedTo(ADMIN, SUPERADMIN),
    upload.single("logo"),
    createClinicValidator,
    validateMiddleware,
    createClinicController,
  )
  .get(getAllClinicsController);

router
  .route("/:id")
  .get(clinicIdValidator, validateMiddleware, getClinicByIdController)
  .patch(
    allowedTo(ADMIN, SUPERADMIN),
    upload.single("logo"),
    updateClinicValidator,
    validateMiddleware,
    updateClinicController,
  )
  .delete(
    allowedTo(ADMIN, SUPERADMIN),
    clinicIdValidator,
    validateMiddleware,
    deleteClinicController,
  );

module.exports = router;
