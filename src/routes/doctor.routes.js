const express = require("express");

const {
  createDoctorValidator,
  updateDoctorValidator,
  doctorIdValidator,
} = require("../validators/doctor.validator");

const {
  createDoctorController,
  getAllDoctorsController,
  getDoctorByIdController,
  updateDoctorController,
  deleteDoctorController,
} = require("../controller/doctor.controller");

const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);

router
  .route("/")
  .post(
    allowedTo(ADMIN),
    createDoctorValidator,
    validateMiddleware,
    createDoctorController,
  )
  .get(getAllDoctorsController);

router
  .route("/:id")
  .get(doctorIdValidator, validateMiddleware, getDoctorByIdController)
  .patch(
    allowedTo(ADMIN),
    updateDoctorValidator,
    validateMiddleware,
    updateDoctorController,
  )
  .delete(
    allowedTo(ADMIN),
    doctorIdValidator,
    validateMiddleware,
    deleteDoctorController,
  );

module.exports = router;
