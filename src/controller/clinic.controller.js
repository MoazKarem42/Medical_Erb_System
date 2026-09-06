const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createClinicService,
  getAllClinicsService,
  getClinicByIdService,
  updateClinicService,
  deleteClinicService,
} = require("../services/clinic.service");
const { SUCCESS } = require("../utils/http.status");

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
  const { clinics, meta } = await getAllClinicsService(req.query);

  return res.status(200).json({
    status: SUCCESS,
    data: clinics,
    meta,
  });
});

//================== GET CLINIC BY ID CONTROLLER

const getClinicByIdController = asyncErrorWrapper(async (req, res) => {
  const clinic = await getClinicByIdService(req.params.id);

  return res.status(200).json({
    status: SUCCESS,
    data: clinic,
  });
});

//================== UPDATE CLINIC CONTROLLER

const updateClinicController = asyncErrorWrapper(async (req, res) => {
  const clinic = await updateClinicService(req.params.id, req);

  return res.status(200).json({
    status: SUCCESS,
    data: clinic,
  });
});

//================== DELETE CLINIC CONTROLLER (Soft Delete)

const deleteClinicController = asyncErrorWrapper(async (req, res) => {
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
