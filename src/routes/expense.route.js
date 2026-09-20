const express = require("express");

const {
  createExpenseValidator,
  updateExpenseValidator,
  expenseIdValidator,
} = require("../validators/expense.validator");

const {
  createExpenseController,
  getAllExpensesController,
  getExpenseByIdController,
  updateExpenseController,
  deleteExpenseController,
  getExpenseSummaryController,
} = require("../controller/expense.controller");

const upload = require("../middlewares/upload.middleware");
const validateMiddleware = require("../middlewares/validator");
const authenticate = require("../middlewares/authenticate");
const tenantScope = require("../middlewares/tenantScope.middleware");
const allowedTo = require("../middlewares/allowed.middleare");
const { ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN } = require("../utils/roles");

const router = express.Router();

router.use(authenticate);
router.use(tenantScope);

//================== SUMMARY ROUTE (MUST BE BEFORE /:id)
router
  .route("/summary")
  .get(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN),
    getExpenseSummaryController,
  );

//================== ROOT ROUTES (CREATE & GET ALL)
router
  .route("/")
  .post(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN),
    upload.single("receiptImage"),
    createExpenseValidator,
    validateMiddleware,
    createExpenseController,
  )
  .get(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN),
    getAllExpensesController,
  );

//================== BY ID ROUTES (GET, UPDATE, DELETE)
router
  .route("/:id")
  .get(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN),
    expenseIdValidator,
    validateMiddleware,
    getExpenseByIdController,
  )
  .patch(
    allowedTo(ADMIN, RECEPTIONIST, ACCOUNTANT, SUPERADMIN),
    upload.single("receiptImage"),
    updateExpenseValidator,
    validateMiddleware,
    updateExpenseController,
  )
  .delete(
    allowedTo(ADMIN, SUPERADMIN),
    expenseIdValidator,
    validateMiddleware,
    deleteExpenseController,
  );

module.exports = router;
