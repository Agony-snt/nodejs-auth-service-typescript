import { usersModel } from "../../models/User";
import { generateAccessToken, generateRefreshToken } from "../../utils/generateToken";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { errorResponse, successResponse } from "../../utils/responses";
import configs from "../../../configs";
import type { Request, Response, NextFunction } from "express";
import { AuthPayload } from "../../types/auth";


const register = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { firstname, lastname, username, phone, email, password } = req.body;

        const isUsernameExits = await usersModel.findOne({ username });
        if (isUsernameExits) {
            errorResponse(res, 409, "Username already exists !");
            return;
        }

        const isPhoneNumberExists = await usersModel.findOne({ phone });
        if (isPhoneNumberExists) {
            errorResponse(res, 409, "Phone number already exists !");
            return;
        }

        if (email) {
            const isEmailExists = await usersModel.findOne({ email });
            if (isEmailExists) {
                errorResponse(res, 409, "Email address already exists !");
                return;
            }
        }

        const usersCount = await usersModel.find({}).countDocuments();

        let user = new usersModel({
            firstname,
            lastname,
            username,
            phone,
            email: email || null,
            password
        });
        if (usersCount === 0) {
            user.role = "admin";
        }

        const accessToken = generateAccessToken(user._id, user.role);
        const refreshToken = generateRefreshToken(user._id, user.role);
        const hashedRefreshToken = await bcrypt.hash(refreshToken, 12);
        user.refresh_token = hashedRefreshToken;

        res.cookie("access-token", accessToken, {
            httpOnly: true,
            maxAge: 5 * 60 * 1000
        });
        res.cookie("refresh-token", refreshToken, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        await user.save();

        successResponse(res, 201, "Signed up successfully", user);
        return;
    } catch (err) {
        next(err);
    }
};

const login = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { identifier, password } = req.body;
        const user = await usersModel.findOne({ $or: [{ username: identifier }, { phone: identifier }] }).select("password");
        if (!user) {
            errorResponse(res, 400, "Invalid credentials !");
            return;
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            errorResponse(res, 400, "Invalid credentials !");
            return;
        }

        const accessToken = generateAccessToken(user._id, user.role);
        const refreshToken = generateRefreshToken(user._id, user.role);
        const hashedRefreshToken = await bcrypt.hash(refreshToken, 12);

        res.cookie("access-token", accessToken, {
            httpOnly: true,
            maxAge: 5 * 60 * 1000
        });
        res.cookie("refresh-token", refreshToken, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        await usersModel.updateOne({ _id: user._id }, { $set: { refresh_token: hashedRefreshToken } });

        successResponse(res, 200, "Signed in successfully");
        return;
    } catch (err) {
        next(err);
    }
};

const logout = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        await usersModel.updateOne({ _id: req.user._id }, { $set: { refresh_token: null } });
        res.clearCookie("access-token");
        res.clearCookie("refresh-token");

        successResponse(res, 200, "Logged out successfully");
        return;
    } catch (err) {
        next(err);
    }
};

const getMe = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const user = req.user;
        successResponse(res, 202, "User retrieved successfully", user);
        return;
    } catch (err) {
        next(err);
    }
};

const checkAuth = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        successResponse(res, 202, "User is authenticated")
        return;
    } catch (err) {
        next(err);
    }
};

const refresh = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const refreshToken = req.cookies["refresh-token"];
        if (!refreshToken) {
            errorResponse(res, 401, "Login required !");
            return;
        }

        const isVerified = jwt.verify(refreshToken, configs.auth.refreshSecret) as AuthPayload;
        if (!isVerified) {
            errorResponse(res, 401, "Login required !");
            return;
        }

        const user = await usersModel.findById(isVerified.id).select("refresh_token");
        if (!user) {
            errorResponse(res, 401, "Login required !");
            return;
        }

        if (!user.refresh_token) {
            errorResponse(res, 401, "Login required !");
            return;
        }

        const isMatch = await bcrypt.compare(refreshToken, user.refresh_token);
        if (!isMatch) {
            errorResponse(res, 401, "Login required !");
            return;
        }

        const accessToken = generateAccessToken(user._id, user.role);
        res.cookie("access-token", accessToken, {
            httpOnly: true,
            maxAge: 5 * 60 * 1000
        });

        successResponse(res, 200, "Token got refreshed successfully");
        return;
    } catch (err) {
        next(err);
    }
};

export default {
    register,
    login,
    logout,
    getMe,
    checkAuth,
    refresh
};