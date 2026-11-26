import jwt from "jsonwebtoken";
import configs from "../../configs";
import type { Request, Response, NextFunction } from "express";
import { usersModel } from "../models/User";
import { errorResponse } from "../utils/responses";
import type { AuthPayload } from "../types/auth";

export const isAuth = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const token = req.cookies["access-token"];
        if (!token) {
            errorResponse(res, 401, "Login required !");
            return;
        }

        const payload = jwt.verify(token, configs.auth.accessSecret) as AuthPayload;
        if (!payload) {
            errorResponse(res, 401, "Login required !");
            return;
        }

        const user = await usersModel.findById(payload.id);
        if (!user) {
            errorResponse(res, 401, "Login required !");
            return;
        }

        req.user = user;
        return next();
    } catch (err) {
        next(err);
    }
};