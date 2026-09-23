const { body, param } = require("express-validator");

//================== CREATE EXPENSE VALIDATOR

const createExpenseValidator = [
  body("branch")
    .notEmpty()
    .withMessage("Branch Is Required")
    .isMongoId()
    .withMessage("Invalid Branch Id"),

  body("title")
    .notEmpty()
    .withMessage("Expense Title Is Required")
    .isString()
    .withMessage("Title Must Be A String")
    .trim(),

  body("amount")
    .notEmpty()
    .withMessage("Amount Is Required")
    .isFloat({ min: 0.01 })
    .withMessage("Amount Must Be Greater Than 0"),

  body("category")
    .optional()
    .isString()
    .withMessage("Category Must Be A String")
    .trim(),

  body("date")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format"),

  body("paymentMethod")
    .optional()
    .isString()
    .withMessage("Payment Method Must Be A String")
    .trim(),

  body("description")
    .optional()
    .isString()
    .withMessage("Description Must Be A String")
    .trim(),

  body("receiptNumber")
    .optional()
    .isString()
    .withMessage("Receipt Number Must Be A String")
    .trim(),

  body("receiptImage")
    .optional({ nullable: true })
    .custom((val) => {
      if (val === null || val === "" || typeof val === "undefined") return true;
      if (typeof val !== "object") {
        throw new Error("receiptImage Must Be An Object");
      }
      return true;
    }),

  body("receiptImage.url")
    .optional({ nullable: true })
    .isString()
    .withMessage("receiptImage url Must Be A String"),

  body("receiptImage.publicId")
    .optional({ nullable: true })
    .isString()
    .withMessage("receiptImage publicId Must Be A String"),
];

//================== UPDATE EXPENSE VALIDATOR

const updateExpenseValidator = [
  param("id").isMongoId().withMessage("Invalid Expense Id"),

  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),

  body("title")
    .optional()
    .isString()
    .withMessage("Title Must Be A String")
    .trim(),

  body("amount")
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage("Amount Must Be Greater Than 0"),

  body("category")
    .optional()
    .isString()
    .withMessage("Category Must Be A String")
    .trim(),

  body("date")
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid Date Format"),

  body("paymentMethod")
    .optional()
    .isString()
    .withMessage("Payment Method Must Be A String")
    .trim(),

  body("description")
    .optional()
    .isString()
    .withMessage("Description Must Be A String")
    .trim(),

  body("receiptNumber")
    .optional()
    .isString()
    .withMessage("Receipt Number Must Be A String")
    .trim(),

  body("receiptImage")
    .optional({ nullable: true })
    .custom((val) => {
      if (val === null || val === "" || typeof val === "undefined") return true;
      if (typeof val !== "object") {
        throw new Error("receiptImage Must Be An Object");
      }
      return true;
    }),

  body("receiptImage.url")
    .optional({ nullable: true })
    .isString()
    .withMessage("receiptImage url Must Be A String"),

  body("receiptImage.publicId")
    .optional({ nullable: true })
    .isString()
    .withMessage("receiptImage publicId Must Be A String"),
];

//================== EXPENSE ID VALIDATOR

const expenseIdValidator = [
  param("id").isMongoId().withMessage("Invalid Expense Id"),
];

module.exports = {
  createExpenseValidator,
  updateExpenseValidator,
  expenseIdValidator,
};
