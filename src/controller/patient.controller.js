const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createPatientService,
  getAllPatientsService,
  getPatientByIdService,
  updatePatientService,
  deletePatientService,
  getPatientStatementService,
} = require("../services/patient.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE PATIENT CONTROLLER

const createPatientController = asyncErrorWrapper(async (req, res) => {
  const patient = await createPatientService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: patient,
  });
});

//================== GET ALL PATIENTS CONTROLLER

const getAllPatientsController = asyncErrorWrapper(async (req, res) => {
  const { patients, meta } = await getAllPatientsService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: patients,
    meta,
  });
});

//================== GET PATIENT BY ID CONTROLLER

const getPatientByIdController = asyncErrorWrapper(async (req, res) => {
  const patient = await getPatientByIdService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: patient,
  });
});

//================== UPDATE PATIENT CONTROLLER

const updatePatientController = asyncErrorWrapper(async (req, res) => {
  const patient = await updatePatientService(req.params.id, req);

  return res.status(200).json({
    status: SUCCESS,
    data: patient,
  });
});

//================== DELETE PATIENT CONTROLLER (Hard Delete)

const deletePatientController = asyncErrorWrapper(async (req, res) => {
  await deletePatientService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    message: "Patient deleted successfully",
  });
});

//================== GET PATIENT STATEMENT CONTROLLER

const getPatientStatementController = asyncErrorWrapper(async (req, res) => {
  const statement = await getPatientStatementService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: statement,
  });
});

module.exports = {
  createPatientController,
  getAllPatientsController,
  getPatientByIdController,
  updatePatientController,
  deletePatientController,
  getPatientStatementController,
};
