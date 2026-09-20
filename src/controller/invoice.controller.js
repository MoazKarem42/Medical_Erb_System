const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createInvoiceService,
  getAllInvoicesService,
  getInvoiceByIdService,
  updateInvoiceService,
  deleteInvoiceService,
} = require("../services/invoice.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE INVOICE CONTROLLER

const createInvoiceController = asyncErrorWrapper(async (req, res) => {
  const invoice = await createInvoiceService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: invoice,
  });
});

//================== GET ALL INVOICES CONTROLLER

const getAllInvoicesController = asyncErrorWrapper(async (req, res) => {
  const { invoices, meta } = await getAllInvoicesService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: invoices,
    meta,
  });
});

//================== GET INVOICE BY ID CONTROLLER

const getInvoiceByIdController = asyncErrorWrapper(async (req, res) => {
  const invoice = await getInvoiceByIdService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: invoice,
  });
});

//================== UPDATE INVOICE CONTROLLER

const updateInvoiceController = asyncErrorWrapper(async (req, res) => {
  const invoice = await updateInvoiceService(req.params.id, req);

  return res.status(200).json({
    status: SUCCESS,
    data: invoice,
  });
});

//================== DELETE INVOICE CONTROLLER (Hard Delete)

const deleteInvoiceController = asyncErrorWrapper(async (req, res) => {
  const invoice = await deleteInvoiceService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: invoice,
  });
});

module.exports = {
  createInvoiceController,
  getAllInvoicesController,
  getInvoiceByIdController,
  updateInvoiceController,
  deleteInvoiceController,
};
