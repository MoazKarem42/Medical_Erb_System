const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createMedicalRecordService,
  getAllMedicalRecordsService,
  getMedicalRecordByIdService,
  updateMedicalRecordService,
  deleteMedicalRecordService,
  restoreMedicalRecordService,
  deleteAttachmentService,
} = require("../services/medical-records.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE MEDICAL RECORD CONTROLLER

const createMedicalRecordController = asyncErrorWrapper(async (req, res) => {
  const record = await createMedicalRecordService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: record,
  });
});

//================== GET ALL MEDICAL RECORDS CONTROLLER

const getAllMedicalRecordsController = asyncErrorWrapper(async (req, res) => {
  const { records, meta } = await getAllMedicalRecordsService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: records,
    meta,
  });
});

//================== GET MEDICAL RECORD BY ID CONTROLLER

const getMedicalRecordByIdController = asyncErrorWrapper(async (req, res) => {
  const record = await getMedicalRecordByIdService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: record,
  });
});

//================== UPDATE MEDICAL RECORD CONTROLLER

const updateMedicalRecordController = asyncErrorWrapper(async (req, res) => {
  const record = await updateMedicalRecordService(req.params.id, req);

  return res.status(200).json({
    status: SUCCESS,
    data: record,
  });
});

//================== DELETE MEDICAL RECORD CONTROLLER (Soft Delete)

const deleteMedicalRecordController = asyncErrorWrapper(async (req, res) => {
  const result = await deleteMedicalRecordService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    message: result.message,
  });
});

//================== RESTORE MEDICAL RECORD CONTROLLER

const restoreMedicalRecordController = asyncErrorWrapper(async (req, res) => {
  const result = await restoreMedicalRecordService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    message: result.message,
    data: result.data,
  });
});

//================== DELETE ATTACHMENT CONTROLLER

const deleteAttachmentController = asyncErrorWrapper(async (req, res) => {
  const result = await deleteAttachmentService(
    req.params.id,
    req.clinicId,
    req.params.attachmentId,
  );

  return res.status(200).json({
    status: SUCCESS,
    message: result.message,
    data: result.data,
  });
});

module.exports = {
  createMedicalRecordController,
  getAllMedicalRecordsController,
  getMedicalRecordByIdController,
  updateMedicalRecordController,
  deleteMedicalRecordController,
  restoreMedicalRecordController,
  deleteAttachmentController,
};
