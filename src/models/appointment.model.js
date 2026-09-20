const { Schema, model } = require("mongoose");

const appointmentSchema = new Schema(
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
      required: [true, "Doctor Is Required"],
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch Is Required"],
    },
    room: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      default: null,
    },
    date: {
      type: Date,
      required: [true, "Appointment Date Is Required"],
    },
    startTime: {
      type: String, // "10:30"
      required: [true, "Start Time Is Required"],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "startTime Must Be In HH:mm Format"],
    },
    endTime: {
      type: String,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "endTime Must Be In HH:mm Format"],
    },
    duration: {
      type: Number,
      min: [5, "Duration Must Be At Least 5 Minutes"],
      default: 30,
    },
    type: {
      type: String,
      enum: {
        values: ["consultation", "follow_up", "treatment", "procedure", "emergency", "other"],
        message: "{VALUE} Is Not A Valid Appointment Type",
      },
      default: "consultation",
    },
    status: {
      type: String,
      enum: {
        values: [
          "scheduled",
          "confirmed",
          "checked_in",
          "in_progress",
          "completed",
          "cancelled",
          "no_show",
        ],
        message: "{VALUE} Is Not A Valid Appointment Status",
      },
      default: "scheduled",
    },
    fee: {
      type: Number,
      min: [0, "Fee Can Not Be Negative"],
      default: 0,
    },
 
    reason: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

appointmentSchema.index({ clinicId: 1, date: 1 });
appointmentSchema.index({ clinicId: 1, doctor: 1 });
appointmentSchema.index({ clinicId: 1, patient: 1 });
appointmentSchema.index({ clinicId: 1, branch: 1 });
appointmentSchema.index({ clinicId: 1, status: 1 });

appointmentSchema.index({ clinicId: 1, date: 1, startTime: 1 });
appointmentSchema.index({ clinicId: 1, doctor: 1, date: 1, startTime: 1 });
appointmentSchema.index({ clinicId: 1, patient: 1, date: 1 });
appointmentSchema.index({ clinicId: 1, branch: 1, date: 1, startTime: 1 });
appointmentSchema.index({ clinicId: 1, status: 1, date: 1 });
appointmentSchema.index({ clinicId: 1, branch: 1, status: 1, date: 1 });

const Appointment = model("Appointment", appointmentSchema);
module.exports = Appointment;
