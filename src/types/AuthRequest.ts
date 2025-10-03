import { Request } from "express";
import { UserDocument } from "../models/user";

export interface AuthRequest extends Request {
  user?: UserDocument;
}
