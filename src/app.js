const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const compression = require("compression");
const { ERROR } = require("./utils/http.status");
const userRouter = require("./routes/user.routes");
const authRoutes = require("./routes/auth.route");
const doctorRouter = require("./routes/doctor.routes");
const clinicRouter = require("./routes/clinic.routes");
const branchRouter = require("./routes/branch.routes");
const patientRouter = require("./routes/patient.routes");
const appointmentRouter = require("./routes/appointment.routes");
const prescriptionRouter = require("./routes/prescription.routes");
const medicalRecordRouter = require("./routes/medical-records.routes");
const serviceRoutes = require("./routes/service.route");
const invoiceRouter = require("./routes/invoice.route");
const paymentRouter = require("./routes/payment.route");
const expenseRouter = require("./routes/expense.route");
const dashboardRouter = require("./routes/dashboard.route");
const reminderRouter = require("./routes/reminder.routes");
const uploadRouter = require("./routes/upload.route");
const notificationRouter = require("./routes/notification.routes");
const app = express();

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.get("/health", (req, res) => res.json({ status: "ok" }));



// cash db
const mongoose = require("mongoose");
let cachedConnectDB = null;
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    try {
      if (!cachedConnectDB) {
        cachedConnectDB = require("../server").connectDB;
      }
      await cachedConnectDB();
    } catch (err) {
      return res.status(503).json({
        status: 503,
        message: "Database connection failed",
        statusText: "error",
        data: null,
      });
    }
  }
  next();
});


//=============== ALL ROUTES
app.use("/api/users", userRouter);
app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRouter);
app.use("/api/clinics", clinicRouter);
app.use("/api/branches", branchRouter);
app.use("/api/patients", patientRouter);
app.use("/api/appointments", appointmentRouter);
app.use("/api/prescriptions", prescriptionRouter);
app.use("/api/medical-records", medicalRecordRouter);
app.use("/api/services", serviceRoutes);
app.use("/api/invoices", invoiceRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/expenses", expenseRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/reminders", reminderRouter);
app.use("/api/uploads", uploadRouter);
app.use("/api/notifications", notificationRouter);






//=============== UN FOUNDED ROUTES
app.use((req, res) => {
  return res.status(404).json({
    status: ERROR,
    message: "This Route Not Found",
  });
});

//=============== CATCH GLOBAL ERRORS
app.use((error, req, res, next) => {
  console.error(error);

  if (error.name === "ValidationError") {
    return res.status(400).json({
      status: 400,
      message: error.message,
      statusText: ERROR,
      data: null,
    });
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0];
    return res.status(409).json({
      status: 409,
      message: `${field} already exists010`,
      statusText: ERROR,
      data: null,
    });
  }

  if (error.name === "MulterError") {
    return res.status(400).json({
      status: 400,
      message:
        error.code === "LIMIT_UNEXPECTED_FILE"
          ? `Unexpected field '${error.field}'. Make sure the form-data field name has no extra spaces and matches the expected field name.`
          : error.message,
      statusText: ERROR,
      data: null,
    });
  }

  res.status(error.statusCode || 500).json({
    status: error.statusCode || 500,
    message: error.message,
    statusText: error.statusText || ERROR,
    data: null,
  });
});

module.exports = app;
