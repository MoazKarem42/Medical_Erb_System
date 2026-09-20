const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createPaymentService,
  getAllPaymentsService,
  getPaymentByIdService,
  updatePaymentService,
  deletePaymentService,
} = require("../services/payment.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE PAYMENT CONTROLLER

const createPaymentController = asyncErrorWrapper(async (req, res) => {
  const payment = await createPaymentService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: payment,
  });
});

//================== GET ALL PAYMENTS CONTROLLER

const getAllPaymentsController = asyncErrorWrapper(async (req, res) => {
  const { payments, meta } = await getAllPaymentsService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: payments,
    meta,
  });
});

//================== GET PAYMENT BY ID CONTROLLER

const getPaymentByIdController = asyncErrorWrapper(async (req, res) => {
  const payment = await getPaymentByIdService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: payment,
  });
});

//================== UPDATE PAYMENT CONTROLLER

const updatePaymentController = asyncErrorWrapper(async (req, res) => {
  const payment = await updatePaymentService(req.params.id, req);

  return res.status(200).json({
    status: SUCCESS,
    data: payment,
  });
});

//================== DELETE PAYMENT CONTROLLER (Hard Delete)

const deletePaymentController = asyncErrorWrapper(async (req, res) => {
  const payment = await deletePaymentService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: payment,
  });
});

module.exports = {
  createPaymentController,
  getAllPaymentsController,
  getPaymentByIdController,
  updatePaymentController,
  deletePaymentController,
};
