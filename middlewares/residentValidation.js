/** @format */

// bsapi/components/residentValidation.js
const { body } = require("express-validator");

exports.validateResidentCreation = [
  body("firstName")
    .notEmpty()
    .withMessage("First name is required.")
    .isString()
    .withMessage("First name must be a string."),
  body("lastName")
    .notEmpty()
    .withMessage("Last name is required.")
    .isString()
    .withMessage("Last name must be a string."),
  body("dateOfBirth")
    .notEmpty()
    .withMessage("Date of birth is required.")
    .isISO8601()
    .withMessage("Date of birth must be a valid date (YYYY-MM-DD)."),
  body("gender")
    .notEmpty()
    .withMessage("Gender is required.")
    .isIn(["Male", "Female", "Other", "Prefer not to say"]) // Match your ENUM in model
    .withMessage("Invalid gender value."),
  body("nationality")
    .notEmpty()
    .withMessage("Nationality is required.")
    .isString()
    .withMessage("Nationality must be a string."),
  body("civilStatus")
    .notEmpty()
    .withMessage("Civil status is required.")
    .isIn(["Single", "Married", "Divorced", "Widowed", "Separated"]) // Match your ENUM in model
    .withMessage("Invalid civil status value."),
  body("streetName")
    .notEmpty()
    .withMessage("Street name is required.")
    .isString()
    .withMessage("Street name must be a string."),
  body("barangay")
    .notEmpty()
    .withMessage("Barangay is required.")
    .isString()
    .withMessage("Barangay must be a string."),
  body("cityMunicipality")
    .notEmpty()
    .withMessage("City/Municipality is required.")
    .isString()
    .withMessage("City/Municipality must be a string."),
  body("province")
    .notEmpty()
    .withMessage("Province is required.")
    .isString()
    .withMessage("Province must be a string."),
  body("contactNumber")
    .notEmpty()
    .withMessage("Contact number is required.")
    .isString()
    .withMessage("Contact number must be a string."),
  body("email")
    .optional({ checkFalsy: true }) // Optional but if provided, must be an email
    .isEmail()
    .withMessage("Invalid email format.")
    .normalizeEmail(),
  // Optional fields
  body("middleName").optional().isString(),
  body("suffix").optional().isString(),
  body("placeOfBirth").optional().isString(),
  body("houseNumber").optional().isString(),
  body("postalCode").optional().isString(),
];

// For update, all fields are optional, but if present, they must be valid
exports.validateResidentUpdate = [
  body("firstName")
    .optional()
    .isString()
    .withMessage("First name must be a string."),
  body("lastName")
    .optional()
    .isString()
    .withMessage("Last name must be a string."),
  body("dateOfBirth")
    .optional()
    .isISO8601()
    .withMessage("Date of birth must be a valid date (YYYY-MM-DD)."),
  body("gender")
    .optional()
    .isIn(["Male", "Female", "Other", "Prefer not to say"])
    .withMessage("Invalid gender value."),
  body("nationality")
    .optional()
    .isString()
    .withMessage("Nationality must be a string."),
  body("civilStatus")
    .optional()
    .isIn(["Single", "Married", "Divorced", "Widowed", "Separated"])
    .withMessage("Invalid civil status value."),
  body("streetName")
    .optional()
    .isString()
    .withMessage("Street name must be a string."),
  body("barangay")
    .optional()
    .isString()
    .withMessage("Barangay must be a string."),
  body("cityMunicipality")
    .optional()
    .isString()
    .withMessage("City/Municipality must be a string."),
  body("province")
    .optional()
    .isString()
    .withMessage("Province must be a string."),
  body("contactNumber")
    .optional()
    .isString()
    .withMessage("Contact number must be a string."),
  body("email")
    .optional({ checkFalsy: true }) // Allows null/empty string, but if not empty/null, it must be valid
    .isEmail()
    .withMessage("Invalid email format.")
    .normalizeEmail(),
  body("middleName").optional().isString(),
  body("suffix").optional().isString(),
  body("placeOfBirth").optional().isString(),
  body("houseNumber").optional().isString(),
  body("postalCode").optional().isString(),
];
