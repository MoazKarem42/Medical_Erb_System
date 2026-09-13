const { query } = require("express-validator");

//================== DASHBOARD QUERY VALIDATOR

const dashboardQueryValidator = [
  query("month")
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage("Month Must Be Between 1 And 12"),

  query("year")
    .optional()
    .isInt({ min: 2000, max: 2100 })
    .withMessage("Invalid Year"),

  query("branch")
    .optional()
    .isMongoId()
    .withMessage("Invalid Branch Id"),
];

module.exports = {
  dashboardQueryValidator,
};
