const { body, param } = require("express-validator");

//================== CREATE SERVICE VALIDATOR

const createServiceValidator = [
  body("name")
    .notEmpty()
    .withMessage("Service Name Is Required")
    .isLength({ min: 2 })
    .withMessage("Service Name Must Be 2 Char At least")
    .isLength({ max: 100 })
    .withMessage("Service Name Must Be Less Than 100 Char"),

  body("description")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Description Must Be A String"),

  body("category")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Category Must Be A String"),

  body("price")
    .notEmpty()
    .withMessage("Price Is Required")
    .isFloat({ min: 0 })
    .withMessage("Price Can Not Be Negative"),

  body("duration")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Duration Can Not Be Negative"),

  body("branch")
    .notEmpty()
    .withMessage("Branch Is Required")
    .isMongoId()
    .withMessage("Invalid Branch Id"),
];

//================== UPDATE SERVICE VALIDATOR

const updateServiceValidator = [
  param("id").isMongoId().withMessage("Invalid Service Id"),

  body("name")
    .optional()
    .isLength({ min: 2 })
    .withMessage("Service Name Must Be 2 Char At least")
    .isLength({ max: 100 })
    .withMessage("Service Name Must Be Less Than 100 Char"),

  body("description")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Description Must Be A String"),

  body("category")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Category Must Be A String"),

  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price Can Not Be Negative"),

  body("duration")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Duration Can Not Be Negative"),

  body("branch")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Branch Id"),
];

//================== SERVICE ID VALIDATOR

const serviceIdValidator = [
  param("id").isMongoId().withMessage("Invalid Service Id"),
];

module.exports = {
  createServiceValidator,
  updateServiceValidator,
  serviceIdValidator,
};
