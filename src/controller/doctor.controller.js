const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createDoctorService,
  getAllDoctorsService,
  getDoctorByIdService,
  updateDoctorService,
  deleteDoctorService,
} = require("../services/doctor.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE DOCTOR CONTROLLER

const createDoctorController = asyncErrorWrapper(async (req, res) => {
  const doctor = await createDoctorService({
    ...req.body,
    clinicId: req.clinicId,
  });

  return res.status(201).json({
    status: SUCCESS,
    data: doctor,
  });
});

//================== GET ALL DOCTORS CONTROLLER

const getAllDoctorsController = asyncErrorWrapper(async (req, res) => {
  const { doctors, meta } = await getAllDoctorsService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: doctors,
    meta,
  });
});

//================== GET DOCTOR BY ID CONTROLLER

const getDoctorByIdController = asyncErrorWrapper(async (req, res) => {
  const doctor = await getDoctorByIdService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: doctor,
  });
});

//================== UPDATE DOCTOR CONTROLLER

const updateDoctorController = asyncErrorWrapper(async (req, res) => {
  const doctor = await updateDoctorService(
    req.params.id,
    req.clinicId,
    req.body,
  );

  return res.status(200).json({
    status: SUCCESS,
    data: doctor,
  });
});

//================== DELETE DOCTOR CONTROLLER (Soft Delete)

const deleteDoctorController = asyncErrorWrapper(async (req, res) => {
  await deleteDoctorService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    message: "Doctor deactivated successfully",
  });
});

module.exports = {
  createDoctorController,
  getAllDoctorsController,
  getDoctorByIdController,
  updateDoctorController,
  deleteDoctorController,
};
