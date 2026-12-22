import express from "express";
import checkAuth from "../middleware/auth.js";
import {
    adminDeleteUser,
    adminGetAllUsers,
    adminUpdateUserRole,
    createUser,
    getCurrentUser,
    loginUser,
    LogoutAll,
    LogoutUser,
    sendOtp,
    verifyOtp
} from "../controllers/userController.js";
const router = express.Router();

router.post("/register", createUser);
router.post("/login", loginUser);
router.post("/logout", checkAuth, LogoutUser);
router.post("/logout-All", checkAuth, LogoutAll);
router.get("/me", checkAuth, getCurrentUser);

router.post("/send-Otp", sendOtp);
router.post("/verify-otp", verifyOtp);

router.use("/admin", checkAuth);
router.get("/admin/users", adminGetAllUsers);
router.patch("/admin/users/:id/role", adminUpdateUserRole);
router.delete("/admin/users/:id", adminDeleteUser);

export default router;
