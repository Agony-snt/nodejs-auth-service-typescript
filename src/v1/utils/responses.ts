import type { Response } from "express";

export const successResponse = <T>(
    res: Response<{ success: boolean, message: string, data: T | null }>,
    statusCode: number,
    message: string,
    data: T | null = null
) => {
    return res.status(statusCode).json({ success: true, message, data });
};

export const errorResponse = <T>(
    res: Response<{ success: boolean, message: string, data: T | null }>,
    statusCode: number,
    message: string,
    data: T | null = null
) => {
    return res.status(statusCode).json({ success: false, message, data });
};