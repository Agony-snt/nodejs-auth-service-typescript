import jwt from "jsonwebtoken";
import configs from "../../configs";
import { Types } from "mongoose";

export const generateAccessToken = (id: Types.ObjectId, role: "admin" | "user") => {
    return jwt.sign(
        { id, role },
        configs.auth.accessSecret,
        { expiresIn: configs.auth.accessExp }
    );
};

export const generateRefreshToken = (id: Types.ObjectId, role: "admin" | "user") => {
    return jwt.sign(
        { id, role },
        configs.auth.refreshSecret,
        { expiresIn: configs.auth.refreshExp }
    );
};