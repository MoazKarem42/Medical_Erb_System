const { body, param } = require("express-validator");

const DAYS = [
  "saturday",
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
];

//================== CREATE BRANCH VALIDATOR

const createBranchValidator = [
  body("clinicId")
    .notEmpty()
    .withMessage("Clinic Is Required")
    .isMongoId()
    .withMessage("Invalid Clinic Id"),

  body("name")
    .notEmpty()
    .withMessage("Branch Name Is Required")
    .isLength({ min: 2 })
    .withMessage("Branch Name Must Be 2 Char At least")
    .isLength({ max: 100 })
    .withMessage("Branch Name Must Be Less Than 100 Char"),

  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),

  body("email")
    .optional({ checkFalsy: true })
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Please Provide A Valid Email"),

  body("address")
    .optional()
    .isString()
    .withMessage("Address Must Be A String"),

  body("workingDays")
    .optional()
    .isArray()
    .withMessage("workingDays Must Be An Array"),

  body("workingDays.*")
    .optional()
    .isIn(DAYS)
    .withMessage("Invalid Working Day"),

  body("workStartTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("workStartTime Must Be In HH:mm Format"),

  body("workEndTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("workEndTime Must Be In HH:mm Format"),
];

//================== UPDATE BRANCH VALIDATOR

const updateBranchValidator = [
  param("id").isMongoId().withMessage("Invalid Branch Id"),

  body("clinicId")
    .optional({ checkFalsy: true })
    .isMongoId()
    .withMessage("Invalid Clinic Id"),

  body("name")
    .optional()
    .isLength({ min: 2 })
    .withMessage("Branch Name Must Be 2 Char At least")
    .isLength({ max: 100 })
    .withMessage("Branch Name Must Be Less Than 100 Char"),

  body("phone")
    .optional({ checkFalsy: true })
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),

  body("email")
    .optional({ checkFalsy: true })
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Please Provide A Valid Email"),

  body("address")
    .optional()
    .isString()
    .withMessage("Address Must Be A String"),

  body("workingDays")
    .optional()
    .isArray()
    .withMessage("workingDays Must Be An Array"),

  body("workingDays.*")
    .optional()
    .isIn(DAYS)
    .withMessage("Invalid Working Day"),

  body("workStartTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("workStartTime Must Be In HH:mm Format"),

  body("workEndTime")
    .optional({ checkFalsy: true })
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("workEndTime Must Be In HH:mm Format"),
];

//================== BRANCH ID VALIDATOR

const branchIdValidator = [
  param("id").isMongoId().withMessage("Invalid Branch Id"),
];

module.exports = {
  createBranchValidator,
  updateBranchValidator,
  branchIdValidator,
};
