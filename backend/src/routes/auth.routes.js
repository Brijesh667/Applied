import { Router } from "express";
import {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  me,
} from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import { registerSchema, loginSchema } from "../validators/auth.validators.js";
import { isAuthenticated } from "../middleware/auth.js";
import { authLimiter, refreshLimiter } from "../middleware/rateLimiters.js";

const router = Router();

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/refresh", refreshLimiter, refresh);
router.post("/logout", logout);
router.post("/logout-all", isAuthenticated, logoutAll);
router.get("/me", isAuthenticated, me);

export default router;
