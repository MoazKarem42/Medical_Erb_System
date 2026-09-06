const { Schema, model } = require("mongoose");

const paymentSchema = new Schema(
  {
    // اختياري: الفورم بيسمح بتسجيل دفعة "بدون فاتورة" (دفعة على الحساب مثلاً)
    invoice: {
      type: Schema.Types.ObjectId,
      ref: "Invoice",
      default: null,
    },
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient Is Required"],
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: [true, "Branch Is Required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount Is Required"],
      min: [0.01, "Amount Must Be Greater Than 0"],
    },
    paymentMethod: {
      type: String,
      enum: {
        values: ["cash", "card", "bank_transfer", "online", "insurance"],
        message: "{VALUE} Is Not A Valid Payment Method",
      },
      required: [true, "Payment Method Is Required"],
    },
    paymentDate: {
      type: Date,
      required: [true, "Payment Date Is Required"],
      default: Date.now,
    },
    transactionNumber: {
      type: String,
      trim: true,
      default: undefined, // undefined بدل "" عشان الـ sparse index يشتغل صح
    },
    reference: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    receivedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

paymentSchema.index({ invoice: 1 });
paymentSchema.index({ patient: 1 });
paymentSchema.index({ paymentDate: 1 });
paymentSchema.index({ patient: 1, paymentDate: 1 });
paymentSchema.index({ transactionNumber: 1 }, { sparse: true });

const Payment = model("Payment", paymentSchema);
module.exports = Payment;
