import express from "express";
import type { Express, Errback, Request, Response, NextFunction } from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import session from "express-session";
import path from "path";

import { router as authRouter } from "./v1/modules/auth/auth.routes";
import { router as usersRouter } from "./v1/modules/users/users.routes";

export const app: Express = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(morgan("dev"));
app.use(session({
    secret: "Secret Key",
    resave: false,
    saveUninitialized: false,
}));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use(express.static(path.join(__dirname, '../public')));


// Routers
app.use("/auth", authRouter);
app.use("/users", usersRouter);


// 404 Error
app.use((
    req: Request,
    res: Response
): void => {
    res.status(404).json({
        status: "404 Not Found",
        message: "Route not found"
    });
});

// Error Handler
app.use((
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(statusCode).json({
        success: false,
        message: message
    });
});