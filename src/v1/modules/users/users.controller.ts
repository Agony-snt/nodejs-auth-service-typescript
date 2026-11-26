import type { Request, Response, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import bcrypt from "bcrypt"
import { usersModel } from "../../models/User";
import { successResponse, errorResponse } from "../../utils/responses";

export const getAll = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const users = await usersModel.find({}).lean();

        successResponse(res, 200, "Users retrieved succesfully", users);
        return;
    } catch (err) {
        next(err);
    }
};

export const update = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = req.user.id;
        const updates = req.body;

        type UserUpdates = {
            firstname?: string;
            lastname?: string;
        };

        // Only allow these fields to be updated directly
        const allowedFields = ["firstname", "lastname"] as const;

        const updateData: UserUpdates = {};

        for (const field of allowedFields) {
            if (updates[field] !== undefined) {
                updateData[field] = updates[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            errorResponse(res, 400, "No valid fields to update");
            return;
        }

        // Get current user to delete old profile picture
        const currentUser = await usersModel.findById(userId);

        // Apply update directly
        const user = await usersModel.findByIdAndUpdate(
            userId,
            updateData,
            { new: true }
        );

        successResponse(res, 200, "User updated successfully", user);
        return;

    } catch (err) {
        next(err);
    }
};

export const removeAccount = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = req.user.id;

        const { password } = req.body;
        const user = await usersModel.findById(userId);
        if (!user) {
            errorResponse(res, 404, "Unexpected error user not found !");
            return;
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            errorResponse(res, 400, "Incorrect password");
            return;
        }

        await usersModel.findByIdAndDelete(userId);

        successResponse(res, 200, "Account deleted successfully");
        return;

    } catch (err) {
        next(err);
    }
};

export const removeUser = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { userId } = req.body;

        if (!isValidObjectId(userId)) {
            errorResponse(res, 400, "Invalid Object ID !");
            return;
        }

        if (!userId) {
            errorResponse(res, 400, "User ID is required");
            return;
        }

        if (userId === req.user.id) {
            errorResponse(res, 400, "Cannot delete your own account");
            return;
        }

        const userToDelete = await usersModel.findById(userId);
        if (!userToDelete) {
            errorResponse(res, 404, "No user found with this ID !");
            return;
        }

        await usersModel.findByIdAndDelete(userId);

        successResponse(res, 200, "User deleted successfully");
        return;

    } catch (err) {
        next(err);
    }
};
