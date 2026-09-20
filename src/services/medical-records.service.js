const MedicalRecord = require("../models/medical-records.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { getPagination, buildMeta } = require("../helpers/pagination");
const {
  populateMedicalRecord,
  uploadMultipleAttachments,
  deleteCloudinaryAttachment,
  validateMedicalRecordReferences,
  buildMedicalRecordFilter,
} = require("../helpers/medical-records.helper");

//================== CREATE MEDICAL RECORD SERVICE

const createMedicalRecordService = async (req) => {
  const data = { ...req.body };

  await validateMedicalRecordReferences(data);

  const files = req.files || (req.file ? [req.file] : []);
  data.attachments = await uploadMultipleAttachments(files);

  const newMedicalRecord = new MedicalRecord(data);
  await newMedicalRecord.save();

  const populatedRecord = await populateMedicalRecord(
    MedicalRecord.findById(newMedicalRecord._id)
  );

  return populatedRecord;
};

//================== GET ALL MEDICAL RECORDS SERVICE

const getAllMedicalRecordsService = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const filter = buildMedicalRecordFilter(query);
  filter.clinicId = query.clinicId;

  const [records, total] = await Promise.all([
    populateMedicalRecord(
      MedicalRecord.find(filter)
        .sort({ visitDate: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
    ).lean(),
    MedicalRecord.countDocuments(filter),
  ]);

  return { records, meta: buildMeta({ page, limit, total }) };
};

//================== GET MEDICAL RECORD BY ID SERVICE

const getMedicalRecordByIdService = async (id, clinicId) => {
  const record = await populateMedicalRecord(
    MedicalRecord.findOne({ _id: id, clinicId, isDeleted: false })
  ).lean();

  if (!record) {
    throw appError.createError(FAIL, "Medical record not found", 404);
  }

  return record;
};

//================== UPDATE MEDICAL RECORD SERVICE

const updateMedicalRecordService = async (id, req) => {
  const clinicId = req.clinicId;
  const existingRecord = await MedicalRecord.findOne({ _id: id, clinicId, isDeleted: false });

  if (!existingRecord) {
    throw appError.createError(FAIL, "Medical record not found", 404);
  }

  const data = { ...req.body };
  await validateMedicalRecordReferences(data, true);

  const files = req.files || (req.file ? [req.file] : []);
  if (files.length > 0) {
    const newAttachments = await uploadMultipleAttachments(files);
    data.attachments = [...(existingRecord.attachments || []), ...newAttachments];
  }

  delete data.isDeleted;
  delete data.deletedAt;

  const updatedRecord = await populateMedicalRecord(
    MedicalRecord.findOneAndUpdate({ _id: id, clinicId }, data, {
      new: true,
      runValidators: true,
    })
  );

  return updatedRecord;
};

//================== DELETE MEDICAL RECORD SERVICE (Soft Delete)

const deleteMedicalRecordService = async (id, clinicId) => {
  const deletedRecord = await MedicalRecord.findOneAndUpdate(
    { _id: id, clinicId, isDeleted: false },
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
    { new: true }
  );

  if (!deletedRecord) {
    throw appError.createError(FAIL, "Medical record not found", 404);
  }

  return { message: "Medical record deleted successfully" };
};

//================== RESTORE MEDICAL RECORD SERVICE

const restoreMedicalRecordService = async (id, clinicId) => {
  const restoredRecord = await populateMedicalRecord(
    MedicalRecord.findOneAndUpdate(
      { _id: id, clinicId, isDeleted: true },
      {
        isDeleted: false,
        deletedAt: null,
      },
      { new: true }
    )
  );

  if (!restoredRecord) {
    throw appError.createError(FAIL, "Medical record not found in deleted records", 404);
  }

  return {
    message: "Medical record restored successfully",
    data: restoredRecord,
  };
};

//================== DELETE ATTACHMENT SERVICE

const deleteAttachmentService = async (id, clinicId, attachmentId) => {
  const record = await MedicalRecord.findOne({ _id: id, clinicId, isDeleted: false });

  if (!record) {
    throw appError.createError(FAIL, "Medical record not found", 404);
  }

  const attachmentIndex = record.attachments.findIndex(
    (att) => att._id.toString() === attachmentId.toString()
  );

  if (attachmentIndex === -1) {
    throw appError.createError(FAIL, "Attachment not found", 404);
  }

  const [removedAttachment] = record.attachments.splice(attachmentIndex, 1);
  await deleteCloudinaryAttachment(
    removedAttachment.publicId,
    removedAttachment.resourceType
  );
  await record.save();

  const populatedRecord = await populateMedicalRecord(
    MedicalRecord.findById(id)
  );

  return {
    message: "Attachment deleted successfully",
    data: populatedRecord,
  };
};

module.exports = {
  createMedicalRecordService,
  getAllMedicalRecordsService,
  getMedicalRecordByIdService,
  updateMedicalRecordService,
  deleteMedicalRecordService,
  restoreMedicalRecordService,
  deleteAttachmentService,
};
