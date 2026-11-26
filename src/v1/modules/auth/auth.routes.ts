import express from "express";
import type { Router } from "express";

import { validate, loginSchema, registerSchema } from "../../utils/validation";
import authCtrl from "./auth.controller";
import { isAuth } from "../../middlewares/authCheck";

export const router: Router = express.Router();

router.route("/register").post(validate(registerSchema), authCtrl.register);

router.route("/login").post(validate(loginSchema), authCtrl.login);

router.route("/logout").post(isAuth, authCtrl.logout);

router.route("/me").get(isAuth, authCtrl.getMe);

router.route("/check").get(isAuth, authCtrl.checkAuth);

router.route("/refresh").post(authCtrl.refresh);
