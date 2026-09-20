const { Schema, model } = require("mongoose");

const invoiceSchema = new Schema(
  {
    clinicId: {
      type: Schema.Types.ObjectId,
      ref: "Clinic",
      required: [true, "Clinic Is Required"],
    },
    invoiceNumber: {
      type: String,
      required: [true, "Invoice Number Is Required"],
      trim: true,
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
    service: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: [true, "Service Is Required"],
    },
    price: {
      type: Number,
      required: [true, "Price Is Required"],
      min: [0, "Price Can Not Be Negative"],
    },
    discount: {
      type: Number,
      min: [0, "Discount Can Not Be Negative"],
      default: 0,
    },
    total: {
      type: Number,
      required: [true, "Total Is Required"],
      min: [0, "Total Can Not Be Negative"],
    },
    paidAmount: {
      type: Number,
      min: [0, "Paid Amount Can Not Be Negative"],
      default: 0,
    },
    remainingAmount: {
      type: Number,
      min: [0, "Remaining Amount Can Not Be Negative"],
      default: 0,
    },
    status: {
      type: String,
      enum: ["unpaid", "partially_paid", "paid"],
      default: "unpaid",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

// invoiceNumber is now unique per clinic instead of globally
invoiceSchema.index({ clinicId: 1, invoiceNumber: 1 }, { unique: true });
invoiceSchema.index({ clinicId: 1, patient: 1 });
invoiceSchema.index({ clinicId: 1, branch: 1 });
invoiceSchema.index({ clinicId: 1, status: 1 });
invoiceSchema.index({ clinicId: 1, issueDate: -1 });
invoiceSchema.index({ clinicId: 1, service: 1 });
invoiceSchema.index({ clinicId: 1, branch: 1, issueDate: -1 });
invoiceSchema.index({ clinicId: 1, branch: 1, status: 1 });
invoiceSchema.index({ clinicId: 1, patient: 1, createdAt: -1 });

const Invoice = model("Invoice", invoiceSchema);
module.exports = Invoice;