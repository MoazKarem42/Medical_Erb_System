const express = require("express");

const {
  createInvoiceValidator,
  updateInvoiceValidator,
  invoiceIdValidator,
} = require("../validators/invoice.validator");

const {
  createInvoiceController,
  getAllInvoicesController,
  getInvoiceByIdController,
  updateInvoiceController,
  deleteInvoiceController,
} = require("../controller/invoice.controller");

const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, RECEPTIONIST, ACCOUNTANT } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);

router
  .route("/")
  .post(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT),
    createInvoiceValidator,
    validateMiddleware,
    createInvoiceController,
  )
  .get(getAllInvoicesController);

router
  .route("/:id")
  .get(invoiceIdValidator, validateMiddleware, getInvoiceByIdController)
  .patch(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT),
    updateInvoiceValidator,
    validateMiddleware,
    updateInvoiceController,
  )
  .delete(
    allowedTo(ADMIN),
    invoiceIdValidator,
    validateMiddleware,
    deleteInvoiceController,
  );

module.exports = router;
