const express = require("express");

const {
  createPaymentValidator,
  updatePaymentValidator,
  paymentIdValidator,
} = require("../validators/payment.validator");

const {
  createPaymentController,
  getAllPaymentsController,
  getPaymentByIdController,
  updatePaymentController,
  deletePaymentController,
} = require("../controller/payment.controller");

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
    createPaymentValidator,
    validateMiddleware,
    createPaymentController,
  )
  .get(getAllPaymentsController);

router
  .route("/:id")
  .get(paymentIdValidator, validateMiddleware, getPaymentByIdController)
  .patch(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN),
    updatePaymentValidator,
    validateMiddleware,
    updatePaymentController,
  )
  .delete(
    allowedTo(ADMIN, SUPERADMIN),
    paymentIdValidator,
    validateMiddleware,
    deletePaymentController,
  );

module.exports = router;
