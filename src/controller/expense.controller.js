const asyncErrorWrapper = require("../middlewares/error.middleware");
const {
  createExpenseService,
  getAllExpensesService,
  getExpenseByIdService,
  updateExpenseService,
  deleteExpenseService,
  getExpenseSummaryService,
} = require("../services/expense.service");
const { SUCCESS } = require("../utils/http.status");

//================== CREATE EXPENSE CONTROLLER

const createExpenseController = asyncErrorWrapper(async (req, res) => {
  const expense = await createExpenseService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: expense,
  });
});

//================== GET ALL EXPENSES CONTROLLER

const getAllExpensesController = asyncErrorWrapper(async (req, res) => {
  const { expenses, meta } = await getAllExpensesService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: expenses,
    meta,
  });
});

//================== GET EXPENSE BY ID CONTROLLER

const getExpenseByIdController = asyncErrorWrapper(async (req, res) => {
  const expense = await getExpenseByIdService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: expense,
  });
});

//================== UPDATE EXPENSE CONTROLLER

const updateExpenseController = asyncErrorWrapper(async (req, res) => {
  const expense = await updateExpenseService(req.params.id, req);

  return res.status(200).json({
    status: SUCCESS,
    data: expense,
  });
});

//================== DELETE EXPENSE CONTROLLER (Hard Delete)

const deleteExpenseController = asyncErrorWrapper(async (req, res) => {
  const expense = await deleteExpenseService(req.params.id, req.clinicId);

  return res.status(200).json({
    status: SUCCESS,
    data: expense,
  });
});

//================== GET EXPENSE SUMMARY CONTROLLER

const getExpenseSummaryController = asyncErrorWrapper(async (req, res) => {
  const summary = await getExpenseSummaryService({
    ...req.query,
    clinicId: req.clinicId,
  });

  return res.status(200).json({
    status: SUCCESS,
    data: summary,
  });
});

module.exports = {
  createExpenseController,
  getAllExpensesController,
  getExpenseByIdController,
  updateExpenseController,
  deleteExpenseController,
  getExpenseSummaryController,
};
