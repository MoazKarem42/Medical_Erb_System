const { Schema, model } = require("mongoose");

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
    medicines: {
      type: [
        {
          medicineName: {
            type: String,
            required: [true, "Medicine Name Is Required"],
            trim: true,
          },
          timesPerDay: {
            type: Number,
            required: [true, "Times Per Day Is Required"],
            min: [1, "Times Per Day Must Be At Least 1"],
          },
          _id: false,
        },
      ],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Prescription Must Contain At Least One Medicine",
      },
    },
  },
  { timestamps: true },
);

prescriptionSchema.index({ patient: 1 });
prescriptionSchema.index({ doctor: 1 });
prescriptionSchema.index({ patient: 1, prescriptionDate: 1 });

const Prescription = model("Prescription", prescriptionSchema);
module.exports = Prescription;