import { Types } from "mongoose";

export interface IUser {
  _id: Types.ObjectId;
  firstName: string;
  lastName?: string;
  emailId: string;
  password: string;
  age?: number;
  gender?: "male" | "female" | "other";
  photoUrl: string;
  about: string;
  skills: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserMethods {
  getJWT(): Promise<string>;
  validatePassword(passwordInputByUser: string): Promise<boolean>;
}
