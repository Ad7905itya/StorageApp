import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../models/User.js";
import Directory from "../models/DirectoryModel.js";
import File from "../models/FileModel.js";
import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
import { Session } from "../models/Session.js";
import nodemailer from "nodemailer";
import { OTP } from "../models/Otp.js";
import { Email } from "../services/email.js";

dotenv.config();


function setAuthCookie(res, session) {
    try {
        const token = jwt.sign({ userId: session._id },
            process.env.MY_SECRET_KEY,
            { expiresIn: 3600 * 24 * 7 }
        )

        res.cookie("token", token, {
            path: "/",
            secure: false,
            httpOnly: true,
            sameSite: process.env.NODE_ENV === "development" ? "lax" : "none",
            maxAge: 3600 * 24 * 7 * 1000,
        });
    } catch (err) {
        console.log('auth err is %s', err);
    }
}

export const createUser = async (req, res, next) => {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
        return res.status(400).json({ error: "Name, email, and password are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        const foundUser = await User.findOne({ email: normalizedEmail }).session(session);
        if (foundUser) {
            await session.abortTransaction();
            return res.status(409).json({
                error: "User already exists",
                message: "An account with this email already exists. Please login.",
            });
        }

        const rootDirId = new mongoose.Types.ObjectId();
        const userId = new mongoose.Types.ObjectId();

        const rootDirectory = new Directory({
            _id: rootDirId,
            name: `root-${normalizedEmail}`,
            userId,
            parentDirId: null,
            files: [],
            directories: [],
        });

        const newUser = new User({
            _id: userId,
            name: name.trim(),
            email: normalizedEmail,
            password: password, // 1. पहले plain password रखें ताकि schema regex सही से चेक हो
            rootDirId,
        });

        // 2. Schema validation चलाएं
        await newUser.validate();

        newUser.password = await bcrypt.hash(password, 12);

        await rootDirectory.save({ session });
        await newUser.save({ session, validateBeforeSave: false });
        await session.commitTransaction();
        const sessionMod = await Session.create({ userId: newUser._id });

        setAuthCookie(res, sessionMod);
        return res.status(201).json({
            message: "User Registered & Logged In",
            user: {
                _id: userId,
                name: name.trim(),
                email: normalizedEmail,
                rootDirId,
            },
        });
    } catch (err) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }
        if (err.name === "ValidationError") {
            const firstError = Object.values(err.errors)[0].message;
            return res.status(400).json({ error: firstError });
        }
        return next(err);
    } finally {
        session.endSession();
    }
};

export const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email?.trim() || !password?.trim()) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        const normalizedEmail = email.toLowerCase().trim();

        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(normalizedEmail)) {
            return res.status(400).json({ error: "Invalid email format" });
        }

        const userByEmail = await User.findOne({ email: normalizedEmail });
        if (!userByEmail) {
            return res.status(401).json({
                error: "Invalid Credentials",
                message: "Incorrect password. Please try again.",
            });
        }

        const passwordMatch = await bcrypt.compare(password, userByEmail.password);
        if (!passwordMatch) {
            return res.status(401).json({
                error: "Invalid Credentials",
                message: "Incorrect password. Please try again.",
            });
        }

        const rootDir = await Directory.findById(userByEmail.rootDirId);
        if (!rootDir) {
            return res.status(500).json({
                error: "Root directory missing. Please contact support.",
            });
        }

        const allSession = await Session.find({ userId: userByEmail._id });
        if (allSession.length >= 2) {
            await allSession[0].deleteOne();
        }
        const session = await Session.create({ userId: userByEmail._id });
        setAuthCookie(res, session);
        res.json({
            message: "Login successful",
            user: {
                _id: session._id,
                name: userByEmail.name.trim(),
                email: userByEmail.email,
                rootDirId: userByEmail.rootDirId,
            },
        });
    } catch (err) {
        next(err);
    }
}

export const sendOtp = async (req, res, next) => {
    try {
        const { email } = req.body;
        if (!email?.trim()) {
            return res.status(400).json({ error: "Email is required" });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const genOtp = Math.floor(100000 + Math.random() * 900000).toString();

        // Purane OTP delete karke naya save karein (ya upsert karein)
        await OTP.findOneAndUpdate(
            { email: normalizedEmail },
            { otp: genOtp, createdAt: Date.now() },
            { upsert: true, new: true }
        );

        // Testing ke liye terminal mein OTP print kar lein (bina email bheje)
        console.log(`OTP for ${normalizedEmail}: ${genOtp}`);

        // Jab email test karna ho toh isko uncomment kar dein:
        const transporter = nodemailer.createTransport({
            host: "smtp.gmail.com",
            port: 587,
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        await transporter.sendMail({
            from: `Storage App <${process.env.SMTP_USER}>`,
            to: normalizedEmail,
            subject: "For verification OTP",
            html: Email(genOtp),
        });

        return res.status(200).json({ message: "OTP sent successfully" });
    } catch (err) {
        next(err);
    }
};

export const verifyOtp = async (req, res, next) => {
    try {
        const { email, otp } = req.body;
        if (!email?.trim() || !otp?.trim()) {
            return res.status(400).json({ error: "Email and OTP are required" });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const record = await OTP.findOne({ email: normalizedEmail });

        if (!record) {
            return res.status(400).json({ error: "OTP expired or not found" });
        }
        console.log(record.otp, otp.trim().toString())
        if (record.otp !== otp.trim().toString()) {
            return res.status(400).json({ error: "Invalid OTP" });
        }

        // Verify hone ke baad OTP delete kar dein taaki dubara reuse na ho sake
        await OTP.deleteOne({ _id: record._id });

        return res.status(200).json({ message: "Email verified successfully" });
    } catch (err) {
        next(err);
    }
};

export const LogoutUser = async (req, res) => {
    await req.session.deleteOne();
    res.clearCookie("token");
    res.json({ message: "User logged out" });
}

export const LogoutAll = async (req, res) => {
    const user = await User.findById(req.user._id);
    if (!user) {
        res.status(404).json({ message: 'user logout Failed' })
    } else {
        await Session.deleteMany({ userId: user._id });
        res.clearCookie("token");
        res.json({ message: 'user logout all devices.' })
    }
}

export const getCurrentUser = async (req, res, next) => {
    try {
        if (!req.user || !req.user._id) {
            return res.status(401).json({ message: "user not logged in" });
        }
        
        const { _id, name, email } = req.user;
        res.json({ _id, name, email });
    } catch (err) {
        next(err);
    }
}

export const adminGetAllUsers = async (req, res) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
    }

    const users = await User.find({}, "name email role subscriptionPlan subscriptionStatus createdAt").lean();
    res.json({ users });
}

export const adminUpdateUserRole = async (req, res) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
    }

    const { role } = req.body;
    if (!["user", "admin"].includes(role)) {
        return res.status(400).json({ error: "Invalid role" });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
    }

    targetUser.role = role;
    await targetUser.save();

    res.json({
        message: "User role updated", user: {
            _id: targetUser._id,
            name: targetUser.name,
            email: targetUser.email,
            role: targetUser.role,
            subscriptionPlan: targetUser.subscriptionPlan,
            subscriptionStatus: targetUser.subscriptionStatus,
        }
    });
}

export const adminDeleteUser = async (req, res) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
        return res.status(404).json({ error: "User not found" });
    }

    if (targetUser._id.toString() === req.user._id.toString()) {
        return res.status(400).json({ error: "You cannot delete your own admin account" });
    }

    await Directory.deleteMany({ userId: targetUser._id });
    await File.deleteMany({ userId: targetUser._id });
    await targetUser.deleteOne();

    res.json({ message: "User deleted" });
}