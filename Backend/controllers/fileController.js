import mongoose from "mongoose";
import { createWriteStream } from "fs";
import File from "../models/FileModel.js";
import path from "path";
import { rm } from "fs/promises";
import Directory from "../models/DirectoryModel.js";

export const createFile = async (req, res, next) => {
    try {
        const parentDirId = req.params.parentDirId || req.user.rootDirId;
        if (!parentDirId || !mongoose.isValidObjectId(parentDirId)) {
            return res.status(400).json({ message: "Invalid parent directory ID" });
        }

        const filename = decodeURIComponent(req.headers.filename || "untitled").trim() || "untitled";
        const extension = path.extname(filename);

        const parentDir = await Directory.findOne({
            _id: parentDirId,
            userId: req.user._id,
        });
        if (!parentDir) {
            return res.status(404).json({ message: "Parent directory not found" });
        }

        const fileId = new mongoose.Types.ObjectId();
        const fullFileName = `${fileId}${extension}`;
        const filePath = path.join(process.cwd(), "storage", fullFileName);
        const writeStream = createWriteStream(filePath);

        const cleanup = async () => {
            writeStream.destroy();
            await rm(filePath, { force: true }).catch(() => {});
        };

        req.on("aborted", cleanup);
        req.on("error", async (err) => {
            await cleanup();
            if (!res.headersSent) next(err);
        });

        writeStream.on("error", async (err) => {
            await cleanup();
            if (!res.headersSent) next(err);
        });

        writeStream.on("finish", async () => {
            try {
                const fileRecord = new File({
                    _id: fileId,
                    name: filename,
                    extension,
                    parentDirId: parentDir._id,
                    userId: req.user._id,
                });

                await fileRecord.save();
                parentDir.files.push(fileRecord._id);
                await parentDir.save();

                return res.status(201).json({ message: "File Uploaded" });
            } catch (err) {
                await cleanup();
                return next(err);
            }
        });

        req.pipe(writeStream);
    } catch (err) {
        return next(err);
    }
};

export const getFile = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid file ID" });
        }

        const fileData = await File.findById(req.params.id).lean();
        if (!fileData) {
            return res.status(404).json({ message: "File Not Found!" });
        }

        const parentDirectory = await Directory.findOne({
            _id: fileData.parentDirId,
            userId: req.user._id,
        }).lean();
        if (!parentDirectory) {
            return res.status(403).json({ message: "Forbidden" });
        }

        if (req.query.action === "download") {
            const safeFileName = String(fileData.name || "download").replace(/[\r\n"\\]/g, "").trim();
            res.setHeader("Content-Disposition", `attachment; filename="${safeFileName}"`);
        }

        const filePath = path.join(process.cwd(), "storage", `${fileData._id}${fileData.extension}`);
        return res.sendFile(filePath, (err) => {
            if (err && !res.headersSent) {
                return res.status(404).json({ message: "Physical file missing on server." });
            }
        });
    } catch (err) {
        return next(err);
    }
};

export const renameFile = async (req, res, next) => {
    try {
        const { newFilename } = req.body;
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid file ID" });
        }
        if (!newFilename?.trim()) {
            return res.status(400).json({ message: "New filename is required" });
        }

        const fileData = await File.findById(req.params.id);
        if (!fileData) {
            return res.status(404).json({ message: "File not found" });
        }

        const parentDirectory = await Directory.findOne({
            _id: fileData.parentDirId,
            userId: req.user._id,
        }).lean();
        if (!parentDirectory) {
            return res.status(403).json({ message: "Forbidden" });
        }

        fileData.name = newFilename.trim();
        await fileData.save();

        return res.json({ message: "Renamed Successfully" });
    } catch (err) {
        return next(err);
    }
};

export const deleteFile = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid file ID" });
        }

        const fileData = await File.findById(req.params.id);
        if (!fileData) {
            return res.status(404).json({ message: "File Not Found!" });
        }

        const parentDirectory = await Directory.findOne({
            _id: fileData.parentDirId,
            userId: req.user._id,
        });
        if (!parentDirectory) {
            return res.status(403).json({ message: "Forbidden" });
        }

        const filePath = path.join(process.cwd(), "storage", `${fileData._id}${fileData.extension}`);
        await rm(filePath, { force: true });
        await fileData.deleteOne();

        parentDirectory.files = parentDirectory.files.filter(
            (fileId) => fileId.toString() !== fileData._id.toString()
        );
        await parentDirectory.save();

        return res.json({ message: "File Deleted Successfully" });
    } catch (err) {
        return next(err);
    }
};