const { Schema, model } = require("mongoose");

const reminderSchema = new Schema(
  {
    clinicId: {
      type: Schema.Types.ObjectId,
      ref: "Clinic",
      required: [true, "Clinic Is Required"],
    },
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient Is Required"],
    },
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch Is Required"],
    },
    appointment: {
      type: Schema.Types.ObjectId,
      ref: "Appointment",
      default: null,
    },
    type: {
      type: String,
      enum: {
        values: ["appointment", "follow_up", "custom"],
        message: "{VALUE} Is Not A Valid Reminder Type",
      },
      default: "custom",
    },
    message: {
      type: String,
      trim: true,
      default: "",
    },
    reminderDate: {
      type: Date,
      required: [true, "Reminder Date Is Required"],
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "sent", "cancelled"],
        message: "{VALUE} Is Not A Valid Reminder Status",
      },
      default: "pending",
    },
    sentAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

reminderSchema.index({ clinicId: 1, patient: 1 });
reminderSchema.index({ clinicId: 1, branch: 1 });
reminderSchema.index({ clinicId: 1, status: 1, reminderDate: 1 });
reminderSchema.index({ clinicId: 1, reminderDate: 1 });

const Reminder = model("Reminder", reminderSchema);
module.exports = Reminder;
