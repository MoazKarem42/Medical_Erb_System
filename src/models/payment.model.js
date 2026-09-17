const { Schema, model } = require("mongoose");

const paymentSchema = new Schema(
  {
    invoice: {
      type: Schema.Types.ObjectId,
      ref: "Invoice",
      required: [true, "Invoice Is Required"],
    },
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient Is Required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount Is Required"],
      min: [1, "Amount Must Be At Least 1"],
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "bank_transfer", "online"],
      default: "cash",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    paymentDate: {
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

paymentSchema.index({ invoice: 1 });
paymentSchema.index({ patient: 1 });
paymentSchema.index({ paymentDate: -1 });
paymentSchema.index({ patient: 1, paymentDate: -1 });
paymentSchema.index({ paymentDate: -1, amount: 1 });

const Payment = model("Payment", paymentSchema);
module.exports = Payment;