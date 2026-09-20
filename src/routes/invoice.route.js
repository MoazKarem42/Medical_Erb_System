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
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);

router
  .route("/")
  .post(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN),
    createInvoiceValidator,
    validateMiddleware,
    createInvoiceController,
  )
  .get(getAllInvoicesController);

router
  .route("/:id")
  .get(invoiceIdValidator, validateMiddleware, getInvoiceByIdController)
  .patch(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN),
    updateInvoiceValidator,
    validateMiddleware,
    updateInvoiceController,
  )
  .delete(
    allowedTo(ADMIN, SUPERADMIN),
    invoiceIdValidator,
    validateMiddleware,
    deleteInvoiceController,
  );

module.exports = router;
