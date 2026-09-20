const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createAppointmentService,
  getAllAppointmentsService,
  getAppointmentByIdService,
  updateAppointmentService,
  deleteAppointmentService,
} = require("../services/appointment.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE APPOINTMENT CONTROLLER

const createAppointmentController = asyncErrorWrapper(async (req, res) => {
  const appointment = await createAppointmentService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: appointment,
  });
});

//================== GET ALL APPOINTMENTS CONTROLLER

const getAllAppointmentsController = asyncErrorWrapper(async (req, res) => {
  const { appointments, meta } = await getAllAppointmentsService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: appointments,
    meta,
  });
});

//================== GET APPOINTMENT BY ID CONTROLLER

const getAppointmentByIdController = asyncErrorWrapper(async (req, res) => {
  const appointment = await getAppointmentByIdService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: appointment,
  });
});

//================== UPDATE APPOINTMENT CONTROLLER

const updateAppointmentController = asyncErrorWrapper(async (req, res) => {
  const appointment = await updateAppointmentService(req.params.id, req);

  return res.status(200).json({
    status: SUCCESS,
    data: appointment,
  });
});

//================== DELETE APPOINTMENT CONTROLLER (Cancel)

const deleteAppointmentController = asyncErrorWrapper(async (req, res) => {
  const appointment = await deleteAppointmentService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    message: "Appointment cancelled successfully",
    data: appointment,
  });
});

module.exports = {
  createAppointmentController,
  getAllAppointmentsController,
  getAppointmentByIdController,
  updateAppointmentController,
  deleteAppointmentController,
};
