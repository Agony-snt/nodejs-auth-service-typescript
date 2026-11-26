import type { Request, Response, NextFunction } from "express";
import { errorResponse } from "../utils/responses";

export const isAdmin = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    if (req.user.role !== "admin") {
        errorResponse(res, 403, "Don't have access to this route !!");
        return;
    }

    next();
};