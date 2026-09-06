const { Schema, model } = require("mongoose");

// الأدوية متضمنة (Embedded) جوه الروشتة مباشرة، مش Collection منفصلة،
// لأنها بيانات مالهاش معنى لوحدها من غير الروشتة اللي هي جزء منها.
const medicineSchema = new Schema(
  {
    medicineName: {
      type: String,
      required: [true, "Medicine Name Is Required"],
      trim: true,
    },
    dosage: {
      type: String, // "500mg"
      trim: true,
      default: "",
    },
    frequency: {
      type: String, // "2 times daily"
      trim: true,
      default: "",
    },
    duration: {
      type: String, // "7 days"
      trim: true,
      default: "",
    },
    route: {
      type: String,
      enum: {
        values: ["oral", "topical", "injection", "drops", "inhalation", "other"],
        message: "{VALUE} Is Not A Valid Route",
      },
      default: "oral",
    },
    instructions: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false },
);

const prescriptionSchema = new Schema(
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
    prescriptionDate: {
      type: Date,
      required: [true, "Prescription Date Is Required"],
      default: Date.now,
    },
    diagnosis: {
      type: String,
      trim: true,
      default: "",
    },
    medicines: {
      type: [medicineSchema],
      // لازم روشتة واحدة على الأقل تحتوي على دواء واحد على الأقل
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Prescription Must Contain At Least One Medicine",
      },
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

prescriptionSchema.index({ patient: 1 });
prescriptionSchema.index({ doctor: 1 });
prescriptionSchema.index({ appointment: 1 });
prescriptionSchema.index({ prescriptionDate: 1 });
prescriptionSchema.index({ patient: 1, prescriptionDate: 1 });
prescriptionSchema.index({ doctor: 1, prescriptionDate: 1 });

const Prescription = model("Prescription", prescriptionSchema);
module.exports = Prescription;
