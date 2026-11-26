import express from "express";
import type { Router } from "express";
import * as usersCtrl from "./users.controller";
import { isAuth } from "../../middlewares/authCheck";
import { isAdmin } from "../../middlewares/authGaurd";
import { validate, profileUpdateSchema, deleteAccountSchema } from "../../utils/validation";

export const router: Router = express.Router();

router.route("/").get(isAuth, isAdmin, usersCtrl.getAll);

router.route("/update").patch(validate(profileUpdateSchema), usersCtrl.update);

router.route("/remove-account").delete(isAuth, validate(deleteAccountSchema), usersCtrl.removeAccount);

router.route("/kick").delete(isAuth, isAdmin, usersCtrl.removeUser);