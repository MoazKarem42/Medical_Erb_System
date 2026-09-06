const { Schema, model } = require("mongoose");

// بند تفصيلي اختياري (لو حابب تفصّل الفاتورة لخدمات متعددة لاحقًا).
// الفورم الحالي بيدخل مبلغ واحد بس، فالحقل ده مش إجباري.
const invoiceItemSchema = new Schema(
  {
    service: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      default: null,
    },
    name: {
      type: String,
      required: [true, "Item Name Is Required"],
      trim: true,
    },
    quantity: {
      type: Number,
      min: [1, "Quantity Must Be At Least 1"],
      default: 1,
    },
    price: {
      type: Number,
      required: [true, "Item Price Is Required"],
      min: [0, "Price Can Not Be Negative"],
    },
    total: {
      type: Number,
      min: [0, "Total Can Not Be Negative"],
      required: [true, "Item Total Is Required"],
    },
  },
  { _id: false },
);

const invoiceSchema = new Schema(
  {
    // بيتولد تلقائيًا في الـ Service بصيغة "INV-001" وهكذا
    invoiceNumber: {
      type: String,
      required: [true, "Invoice Number Is Required"],
      unique: true,
      trim: true,
    },
    patient: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient Is Required"],
    },
    // اختياري: فاتورة ممكن متتحطش على طبيب معين (مصروفات عامة، خدمة إدارية...)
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
    // اختياري: يُستخدم فقط لو حبيت تفصّل الفاتورة لأكتر من بند
    items: {
      type: [invoiceItemSchema],
      default: [],
    },
    // المبلغ الأساسي قبل الخصم والضريبة (زي حقل "المبلغ *" في الفورم)
    subtotal: {
      type: Number,
      required: [true, "Amount Is Required"],
      min: [0, "Amount Can Not Be Negative"],
    },
    discountPercent: {
      type: Number,
      min: [0, "Discount Percent Can Not Be Negative"],
      max: [100, "Discount Percent Can Not Exceed 100"],
      default: 0,
    },
    // القيمة المحسوبة فعليًا (subtotal * discountPercent / 100) — بتتحسب في الـ Service
    discountAmount: {
      type: Number,
      min: [0, "Discount Amount Can Not Be Negative"],
      default: 0,
    },
    taxPercent: {
      type: Number,
      min: [0, "Tax Percent Can Not Be Negative"],
      default: 14, // القيمة الافتراضية زي ما ظاهر في الفورم (ضريبة القيمة المضافة)
    },
    // القيمة المحسوبة فعليًا على الوعاء الضريبي (subtotal - discountAmount) * taxPercent / 100
    taxAmount: {
      type: Number,
      min: [0, "Tax Amount Can Not Be Negative"],
      default: 0,
    },
    total: {
      type: Number,
      min: [0, "Total Can Not Be Negative"],
      required: [true, "Total Is Required"],
    },
    // Cached/denormalized fields: بيتحدثوا من الـ Service layer كل ما يتسجل
    // Payment جديد على الفاتورة دي.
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
      enum: {
        values: ["unpaid", "partially_paid", "paid", "cancelled", "refunded"],
        message: "{VALUE} Is Not A Valid Invoice Status",
      },
      default: "unpaid",
    },
    // طريقة الدفع المتوقعة/المسجلة على الفاتورة (الدفعات الفعلية بتتسجل في Payment)
    paymentMethod: {
      type: String,
      enum: {
        values: ["cash", "card", "bank_transfer", "online", "insurance"],
        message: "{VALUE} Is Not A Valid Payment Method",
      },
      default: "cash",
    },
    issueDate: {
      type: Date,
      required: [true, "Issue Date Is Required"],
      default: Date.now,
    },
    dueDate: {
      type: Date,
      default: null,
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

// invoiceNumber عندها unique index بالفعل
invoiceSchema.index({ patient: 1 });
invoiceSchema.index({ branch: 1 });
invoiceSchema.index({ status: 1 });
invoiceSchema.index({ issueDate: 1 });
invoiceSchema.index({ patient: 1, issueDate: 1 });
invoiceSchema.index({ branch: 1, issueDate: 1 });

const Invoice = model("Invoice", invoiceSchema);
module.exports = Invoice;
