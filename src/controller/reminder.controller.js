const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createReminderService,
  getAllRemindersService,
  getDueRemindersService,
  getReminderByIdService,
  updateReminderService,
  updateReminderStatusService,
  deleteReminderService,
  sendReminderWhatsAppService,
} = require("../services/reminder.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE REMINDER CONTROLLER

const createReminderController = asyncErrorWrapper(async (req, res) => {
  const userId = req.user?._id || req.user?.id;
  const reminder = await createReminderService(req.body, userId);

  return res.status(201).json({
    status: SUCCESS,
    data: reminder,
  });
});

//================== GET ALL REMINDERS CONTROLLER

const getAllRemindersController = asyncErrorWrapper(async (req, res) => {
  const { reminders, meta } = await getAllRemindersService(req.query);

  return res.status(200).json({
    status: SUCCESS,
    data: reminders,
    meta,
  });
});

//================== GET DUE REMINDERS CONTROLLER

const getDueRemindersController = asyncErrorWrapper(async (req, res) => {
  const { reminders, meta } = await getDueRemindersService(req.query);

  return res.status(200).json({
    status: SUCCESS,
    data: reminders,
    meta,
  });
});

//================== GET REMINDER BY ID CONTROLLER

const getReminderByIdController = asyncErrorWrapper(async (req, res) => {
  const reminder = await getReminderByIdService(req.params.id);

  return res.status(200).json({
    status: SUCCESS,
    data: reminder,
  });
});

//================== UPDATE REMINDER CONTROLLER

const updateReminderController = asyncErrorWrapper(async (req, res) => {
  const reminder = await updateReminderService(req.params.id, req.body);

  return res.status(200).json({
    status: SUCCESS,
    data: reminder,
  });
});

//================== UPDATE REMINDER STATUS CONTROLLER

const updateReminderStatusController = asyncErrorWrapper(async (req, res) => {
  const reminder = await updateReminderStatusService(req.params.id, req.body.status);

  return res.status(200).json({
    status: SUCCESS,
    data: reminder,
  });
});

//================== DELETE REMINDER CONTROLLER (Soft Delete -> status: cancelled)

const deleteReminderController = asyncErrorWrapper(async (req, res) => {
  const reminder = await deleteReminderService(req.params.id);

  return res.status(200).json({
    status: SUCCESS,
    message: "Reminder cancelled successfully",
    data: reminder,
  });
});

//================== SEND REMINDER WHATSAPP CONTROLLER

const sendReminderWhatsAppController = asyncErrorWrapper(async (req, res) => {
  const result = await sendReminderWhatsAppService(req.params.id, req.body.phone);

  return res.status(200).json({
    status: SUCCESS,
    message: "Reminder WhatsApp sent successfully",
    data: result,
  });
});

module.exports = {
  createReminderController,
  getAllRemindersController,
  getDueRemindersController,
  getReminderByIdController,
  updateReminderController,
  updateReminderStatusController,
  deleteReminderController,
  sendReminderWhatsAppController,
};
