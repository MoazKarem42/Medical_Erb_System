const { Schema, model } = require("mongoose");

const reportAttachmentSchema = new Schema(
  {
    name: { type: String, trim: true, default: "" },
    url: { type: String, required: [true, "Attachment URL Is Required"] },
    type: { type: String, trim: true, default: "" },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const medicalReportSchema = new Schema(
  {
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
      default: null,
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch Is Required"],
    },
    title: {
      type: String,
      required: [true, "Report Title Is Required"],
      trim: true,
    },
    type: {
      type: String,
      enum: {
        values: [
          "medical_report",
          "laboratory_report",
          "imaging_report",
          "referral",
          "sick_leave",
          "other",
        ],
        message: "{VALUE} Is Not A Valid Report Type",
      },
      default: "medical_report",
    },
    diagnosis: {
      type: String,
      trim: true,
      default: "",
    },
    findings: {
      type: String,
      trim: true,
      default: "",
    },
    recommendations: {
      type: String,
      trim: true,
      default: "",
    },
    content: {
      type: String,
      trim: true,
      default: "",
    },
    attachments: {
      type: [reportAttachmentSchema],
      default: [],
    },
    reportDate: {
      type: Date,
      required: [true, "Report Date Is Required"],
      default: Date.now,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

medicalReportSchema.index({ patient: 1 });
medicalReportSchema.index({ doctor: 1 });
medicalReportSchema.index({ appointment: 1 });
medicalReportSchema.index({ reportDate: 1 });

const MedicalReport = model("MedicalReport", medicalReportSchema);
module.exports = MedicalReport;
