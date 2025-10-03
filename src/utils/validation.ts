import { Request } from "express";
import validator from "validator";

interface ValidationResult {
  isValid: boolean;
  message?: string;
}

export const validateSignUpData = (req: Request): ValidationResult => {
  const { firstName, lastName, emailId, password } = req.body;
  if (!firstName || !lastName) {
    return { isValid: false, message: "First and last name are required." };
  } else if (!validator.isEmail(emailId)) {
    return { isValid: false, message: "Email is not valid." };
  } else if (!password || !validator.isStrongPassword(password)) {
    return {
      isValid: false,
      message:
        "Password must be strong. It should contain at least 8 characters, including uppercase, lowercase, number, and symbol.",
    };
  }
  return { isValid: true };
};

export const validateEditProfileData = (req: Request): ValidationResult => {
  const allowedEditFields = [
    "firstName",
    "lastName",
    "emailId",
    "photoUrl",
    "gender",
    "age",
    "about",
    "skills",
  ];

  const invalidFields = Object.keys(req.body).filter(
    (field) => !allowedEditFields.includes(field),
  );

  if (invalidFields.length > 0) {
    return {
      isValid: false,
      message: `Invalid field(s) in request: ${invalidFields.join(", ")}`,
    };
  }

  return { isValid: true };
};
