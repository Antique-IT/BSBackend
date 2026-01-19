/** @format */

// bsapi/components/formValidation.js

/**
 * Validates the data for creating a new Certificate Request and Applicant.
 * @param {object} data - The request body data from the frontend.
 * @returns {{isValid: boolean, errors: string[]}} - Validation result.
 */
const validateCertificateRequestData = (data) => {
  const errors = [];

  // --- Applicant Details Validation ---
  if (!data.firstName || data.firstName.trim() === "")
    errors.push("First name is required.");
  if (!data.lastName || data.lastName.trim() === "")
    errors.push("Last name is required.");
  if (!data.dateOfBirth || data.dateOfBirth.trim() === "")
    errors.push("Date of Birth is required.");
  // Basic date format check (YYYY-MM-DD)
  if (data.dateOfBirth && !/^\d{4}-\d{2}-\d{2}$/.test(data.dateOfBirth))
    errors.push("Date of Birth must be in ISO 8601 format (YYYY-MM-DD).");

  if (!data.placeOfBirth || data.placeOfBirth.trim() === "")
    errors.push("Place of Birth is required.");
  if (!data.gender || data.gender.trim() === "")
    errors.push("Gender is required.");
  if (data.gender && !["Male", "Female", "Other"].includes(data.gender))
    errors.push("Invalid Gender value.");

  if (!data.nationality || data.nationality.trim() === "")
    errors.push("Nationality is required.");
  if (!data.civilStatus || data.civilStatus.trim() === "")
    errors.push("Civil Status is required.");
  if (
    data.civilStatus &&
    !["Single", "Married", "Widowed", "Divorced"].includes(data.civilStatus)
  )
    errors.push("Invalid Civil Status value.");

  if (!data.contactNumber || data.contactNumber.trim() === "")
    errors.push("Contact number is required.");
  // Basic phone number format (e.g., allow digits and +)
  if (data.contactNumber && !/^[0-9\+\-]+$/.test(data.contactNumber))
    errors.push("Contact number format is invalid.");

  if (!data.email || data.email.trim() === "")
    errors.push("Email is required.");
  // Basic email format check
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    errors.push("Invalid email format.");

  // --- Address Details Validation ---
  if (!data.houseNumber || data.houseNumber.trim() === "")
    errors.push("House number is required.");
  if (!data.streetName || data.streetName.trim() === "")
    errors.push("Street name is required.");
  if (!data.barangay || data.barangay.trim() === "")
    errors.push("Barangay is required.");
  if (!data.cityMunicipality || data.cityMunicipality.trim() === "")
    errors.push("City/Municipality is required.");
  if (!data.province || data.province.trim() === "")
    errors.push("Province is required.");
  if (!data.postalCode || data.postalCode.trim() === "")
    errors.push("Postal code is required.");
  if (data.postalCode && !/^\d{4}$/.test(data.postalCode))
    errors.push("Postal code must be a 4-digit number.");

  // --- Certificate Request Details Validation ---
  if (!data.certificateName || data.certificateName.trim() === "")
    errors.push("Certificate type is required.");
  const allowedCertificateNames = [
    "Certificate of Residency",
    "Certificate of Indigency",
    "Barangay Clearance",
  ]; // This should ideally come from a dynamic source/DB
  if (
    data.certificateName &&
    !allowedCertificateNames.includes(data.certificateName)
  )
    errors.push("Invalid Certificate Type selected.");

  if (!data.purpose || data.purpose.trim() === "")
    errors.push("Purpose is required.");
  if (data.purpose && data.purpose.length < 10)
    errors.push("Purpose must be at least 10 characters long.");

  // --- Transaction ID Validation ---
  if (!data.transactionId || data.transactionId.trim() === "")
    errors.push("Transaction ID is required.");
  if (
    data.transactionId &&
    !/^[A-Z]{3}-\d{8}-[A-Z0-9]{4}$/.test(data.transactionId)
  )
    errors.push("Invalid Transaction ID format.");

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
};

/**
 * Validates the data for creating or updating a Resident record.
 * @param {object} data - The resident data object.
 * @param {boolean} isUpdate - True if validating for an update operation (some fields might be optional).
 * @returns {{isValid: boolean, errors: string[]}} - Validation result.
 */
const validateResidentData = (data, isUpdate = false) => {
  const errors = [];

  // First Name
  if (!isUpdate || data.firstName !== undefined) {
    if (!data.firstName || data.firstName.trim() === "") {
      errors.push("First name is required.");
    }
  }

  // Last Name
  if (!isUpdate || data.lastName !== undefined) {
    if (!data.lastName || data.lastName.trim() === "") {
      errors.push("Last name is required.");
    }
  }

  // Date of Birth
  if (!isUpdate || data.dateOfBirth !== undefined) {
    if (!data.dateOfBirth || data.dateOfBirth.trim() === "") {
      errors.push("Date of Birth is required.");
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.dateOfBirth)) {
      errors.push("Date of Birth must be in ISO 8601 format (YYYY-MM-DD).");
    }
  }

  // Gender
  if (!isUpdate || data.gender !== undefined) {
    if (!data.gender || data.gender.trim() === "") {
      errors.push("Gender is required.");
    } else if (!["Male", "Female", "Other"].includes(data.gender)) {
      errors.push("Invalid Gender value. Must be Male, Female, or Other.");
    }
  }

  // Contact Number
  if (!isUpdate || data.contactNumber !== undefined) {
    if (!data.contactNumber || data.contactNumber.trim() === "") {
      errors.push("Contact number is required.");
    } else if (!/^[0-9\+\-]+$/.test(data.contactNumber)) {
      errors.push("Contact number format is invalid.");
    }
  }

  // Email
  if (!isUpdate || data.email !== undefined) {
    if (!data.email || data.email.trim() === "") {
      errors.push("Email is required.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push("Invalid email format.");
    }
  }

  // Address fields
  if (!isUpdate || data.houseNumber !== undefined) {
    if (!data.houseNumber || data.houseNumber.trim() === "")
      errors.push("House number is required.");
  }
  if (!isUpdate || data.streetName !== undefined) {
    if (!data.streetName || data.streetName.trim() === "")
      errors.push("Street name is required.");
  }
  if (!isUpdate || data.barangay !== undefined) {
    if (!data.barangay || data.barangay.trim() === "")
      errors.push("Barangay is required.");
  }
  if (!isUpdate || data.cityMunicipality !== undefined) {
    if (!data.cityMunicipality || data.cityMunicipality.trim() === "")
      errors.push("City/Municipality is required.");
  }
  if (!isUpdate || data.province !== undefined) {
    if (!data.province || data.province.trim() === "")
      errors.push("Province is required.");
  }
  if (!isUpdate || data.postalCode !== undefined) {
    if (!data.postalCode || data.postalCode.trim() === "") {
      errors.push("Postal code is required.");
    } else if (!/^\d{4}$/.test(data.postalCode)) {
      errors.push("Postal code must be a 4-digit number.");
    }
  }

  return {
    isValid: errors.length === 0,
    errors: errors,
  };
};

module.exports = {
  validateCertificateRequestData,
  validateResidentData, // Export the new validation function
};
