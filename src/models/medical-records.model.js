const { Schema, model } = require("mongoose");

const medicalRecordSchema = new Schema(
  {
    clinicId: {
      type: Schema.Types.ObjectId,
      ref: "Clinic",
      required: [true, "Clinic Is Required"],
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
    },
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient Is Required"],
    },
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "Doctor",
      required: [true, "Doctor Is Required"],
    },
    appointment: {
      type: Schema.Types.ObjectId,
      ref: "Appointment",
    },
    title: {
      type: String,
      trim: true,
      maxLength: [150, "Title Must Be Less Than 150 Char"],
      default: "",
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
    diagnosis: {
      type: String,
      trim: true,
      default: "",
    },
    attachments: [
      {
        name: {
          type: String,
          trim: true,
        },
        url: {
          type: String,
          required: true,
        },
        type: {
          type: String,
          default: "other",
        },
        resourceType: {
          type: String,
          default: "image",
        },
        size: {
          type: Number,
          default: 0,
        },

        publicId: {
          type: String,
          default: "",
        },
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    visitDate: {
      type: Date,
      default: Date.now,
    },
    isPrinted: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

medicalRecordSchema.index({ clinicId: 1, patient: 1, isDeleted: 1 });
medicalRecordSchema.index({ clinicId: 1, patient: 1, visitDate: -1, isDeleted: 1 });
medicalRecordSchema.index({ clinicId: 1, appointment: 1, isDeleted: 1 });
medicalRecordSchema.index({ clinicId: 1, doctor: 1, isDeleted: 1 });
medicalRecordSchema.index({ clinicId: 1, isDeleted: 1 });

const MedicalRecord = model("MedicalRecord", medicalRecordSchema);
module.exports = MedicalRecord;