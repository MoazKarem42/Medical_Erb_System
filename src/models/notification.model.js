const { Schema, model } = require("mongoose");

const notificationSchema = new Schema(
  {
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch Is Required"],
    },
    clinicId: {
      type: Schema.Types.ObjectId,
      ref: "Clinic",
      default: null,
    },
    type: {
      type: String,
      enum: {
        values: [
          "appointment_created",
          "appointment_status_changed",
          "invoice_created",
          "payment_received",
        ],
        message: "{VALUE} Is Not A Valid Notification Type",
      },
      required: [true, "Type Is Required"],
    },
    title: {
      type: String,
      required: [true, "Title Is Required"],
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Message Is Required"],
      trim: true,
    },
    relatedId: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    relatedModel: {
      type: String,
      enum: ["Appointment", "Invoice", "Payment", null],
      default: null,
    },
    readBy: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ branch: 1, createdAt: -1 });
notificationSchema.index({ branch: 1, readBy: 1 });
notificationSchema.index({ clinicId: 1, branch: 1, createdAt: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ relatedId: 1 });

const Notification = model("Notification", notificationSchema);

module.exports = Notification;
