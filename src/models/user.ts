import { Schema, model, Document, Model, Types } from "mongoose";
import { isEmail, isStrongPassword, isURL } from "validator";
import { sign } from "jsonwebtoken";
import bcrypt from "bcrypt";
import { IUser, IUserMethods } from "../types/user";

export type UserDocument = Document & IUser & IUserMethods;

const userSchema = new Schema<UserDocument>(
  {
    firstName: {
      type: String,
      required: true,
      minLength: 4,
      maxLength: 50,
      trim: true,
    },
    lastName: {
      type: String,
      trim: true,
    },
    emailId: {
      type: String,
      lowercase: true,
      required: true,
      unique: true,
      trim: true,
      validate(value: string) {
        if (!isEmail(value)) {
          throw new Error("Invalid email address: " + value);
        }
      },
    },
    password: {
      type: String,
      required: true,
      validate(value: string) {
        if (!isStrongPassword(value)) {
          throw new Error(
            "Password must be strong (min 8 chars, upper/lowercase, number, symbol).",
          );
        }
      },
    },
    age: {
      type: Number,
      min: [18, "You must be at least 18 years old"],
    },
    gender: {
      type: String,
      enum: {
        values: ["male", "female", "other"],
        message: `{VALUE} is not a valid gender type`,
      },
      // validate(value) {
      //   if (!["male", "female", "others"].includes(value)) {
      //     throw new Error("Gender data is not valid");
      //   }
      // },
    },
    photoUrl: {
      type: String,
      default: "https://geographyandyou.com/images/user-profile.png",
      validate(value: string) {
        if (!isURL(value)) {
          throw new Error("Invalid Photo URL: " + value);
        }
      },
    },
    about: {
      type: String,
      default: "This is a default about of the user!",
      maxlength: 500,
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

userSchema.methods.getJWT = function (): string {
  const token = sign({ _id: this._id }, process.env.JWT_SECRET!, {
    expiresIn: "7d",
  });

  return token;
};

userSchema.methods.validatePassword = async function (
  passwordInputByUser: string,
): Promise<boolean> {
  const isPasswordValid = await bcrypt.compare(
    passwordInputByUser,
    this.password,
  );

  return isPasswordValid;
};

export const User: Model<UserDocument> = model<UserDocument>(
  "User",
  userSchema,
);
