import type { JwtPayload } from "jsonwebtoken";
import { Types } from "mongoose";

export interface AuthPayload extends JwtPayload {
    id: Types.ObjectId;
    role: "admin" | "user";
}