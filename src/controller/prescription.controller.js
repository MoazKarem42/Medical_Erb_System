const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createPrescriptionService,
  getAllPrescriptionsService,
  getPrescriptionByIdService,
  updatePrescriptionService,
  deletePrescriptionService,
  sendPrescriptionWhatsAppService,
} = require("../services/prescription.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE PRESCRIPTION CONTROLLER

const createPrescriptionController = asyncErrorWrapper(async (req, res) => {
  const prescription = await createPrescriptionService({
    ...req.body,
    clinicId: req.clinicId,
  });

  return res.status(201).json({
    status: SUCCESS,
    data: prescription,
  });
});

//================== GET ALL PRESCRIPTIONS CONTROLLER

const getAllPrescriptionsController = asyncErrorWrapper(async (req, res) => {
  const { prescriptions, meta } = await getAllPrescriptionsService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: prescriptions,
    meta,
  });
});

//================== GET PRESCRIPTION BY ID CONTROLLER

const getPrescriptionByIdController = asyncErrorWrapper(async (req, res) => {
  const prescription = await getPrescriptionByIdService(
    req.params.id,
    req.clinicId,
  );

  return res.status(200).json({
    status: SUCCESS,
    data: prescription,
  });
});

//================== UPDATE PRESCRIPTION CONTROLLER

const updatePrescriptionController = asyncErrorWrapper(async (req, res) => {
  const prescription = await updatePrescriptionService(
    req.params.id,
    req.clinicId,
    req.body,
  );

  return res.status(200).json({
    status: SUCCESS,
    data: prescription,
  });
});

//================== DELETE PRESCRIPTION CONTROLLER (Hard Delete)

const deletePrescriptionController = asyncErrorWrapper(async (req, res) => {
  await deletePrescriptionService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    message: "Prescription deleted successfully",
  });
});

//================== SEND PRESCRIPTION WHATSAPP CONTROLLER

const sendPrescriptionWhatsAppController = asyncErrorWrapper(async (req, res) => {
  const result = await sendPrescriptionWhatsAppService(
    req.params.id,
    req.clinicId,
    req.body.phone,
  );

  return res.status(200).json({
    status: SUCCESS,
    message: "Prescription WhatsApp details prepared successfully",
    data: result,
  });
});

module.exports = {
  createPrescriptionController,
  getAllPrescriptionsController,
  getPrescriptionByIdController,
  updatePrescriptionController,
  deletePrescriptionController,
  sendPrescriptionWhatsAppController,
};
