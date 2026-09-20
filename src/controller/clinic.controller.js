const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createClinicService,
  getAllClinicsService,
  getClinicByIdService,
  updateClinicService,
  deleteClinicService,
} = require("../services/clinic.service");
const { SUCCESS, FAIL } = require("../utils/http.status");
const appError = require("../utils/app.error");

//================== CREATE CLINIC CONTROLLER

const createClinicController = asyncErrorWrapper(async (req, res) => {
  const clinic = await createClinicService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: clinic,
  });
});

//================== GET ALL CLINICS CONTROLLER

const getAllClinicsController = asyncErrorWrapper(async (req, res) => {
  const query = { ...req.query };
  // If not superadmin, restrict to their own clinic
  if (req.user?.role !== "superadmin" && req.user?.clinicId) {
    query._id = req.user.clinicId;
  }
  const { clinics, meta } = await getAllClinicsService(query);

  return res.status(200).json({
    status: SUCCESS,
    data: clinics,
    meta,
  });
});

//================== GET CLINIC BY ID CONTROLLER

const getClinicByIdController = asyncErrorWrapper(async (req, res) => {
  if (
    req.user?.role !== "superadmin" &&
    req.user?.clinicId &&
    req.user.clinicId.toString() !== req.params.id
  ) {
    throw appError.createError(FAIL, "Access denied to other clinic", 403);
  }

  const clinic = await getClinicByIdService(req.params.id);

  return res.status(200).json({
    status: SUCCESS,
    data: clinic,
  });
});

//================== UPDATE CLINIC CONTROLLER

const updateClinicController = asyncErrorWrapper(async (req, res) => {
  if (
    req.user?.role !== "superadmin" &&
    req.user?.clinicId &&
    req.user.clinicId.toString() !== req.params.id
  ) {
    throw appError.createError(FAIL, "Access denied to other clinic", 403);
  }

  const clinic = await updateClinicService(req.params.id, req);

  return res.status(200).json({
    status: SUCCESS,
    data: clinic,
  });
});

//================== DELETE CLINIC CONTROLLER (Soft Delete)

const deleteClinicController = asyncErrorWrapper(async (req, res) => {
  if (
    req.user?.role !== "superadmin" &&
    req.user?.clinicId &&
    req.user.clinicId.toString() !== req.params.id
  ) {
    throw appError.createError(FAIL, "Access denied to other clinic", 403);
  }

  await deleteClinicService(req.params.id);

  return res.status(200).json({
    status: SUCCESS,
    message: "Clinic deactivated successfully",
  });
});

module.exports = {
  createClinicController,
  getAllClinicsController,
  getClinicByIdController,
  updateClinicController,
  deleteClinicController,
};
