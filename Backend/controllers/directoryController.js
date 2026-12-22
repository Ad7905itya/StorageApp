import mongoose from "mongoose";
import { unlink } from "fs/promises";
import Directory from "../models/DirectoryModel.js";
import File from "../models/FileModel.js";
import path from "path";

export async function deleteDirectoryRecursively(dirId) {
    const stack = [dirId];
    const allDirIds = [];
    const fileIdsToDelete = [];

    while (stack.length) {
        const currentId = stack.pop();
        const directory = await Directory.findById(currentId).lean();
        if (!directory) continue;

        allDirIds.push(currentId);
        if (directory.files?.length) {
            fileIdsToDelete.push(...directory.files);
        }
        if (directory.directories?.length) {
            stack.push(...directory.directories);
        }
    }

    if (fileIdsToDelete.length) {
        const files = await File.find({ _id: { $in: fileIdsToDelete } }).lean();
        await Promise.all(
            files.map((file) =>
                unlink(path.join(process.cwd(), "storage", `${file._id}${file.extension}`)).catch(() => { })
            )
        );
        await File.deleteMany({ _id: { $in: fileIdsToDelete } });
    }

    if (allDirIds.length) {
        await Directory.deleteMany({ _id: { $in: allDirIds } });
    }
}

export const getDirectoryById = async (req, res, next) => {
    try {
        const { user } = req;
        if (!user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const directoryId = req.params.id || user.rootDirId.toString();
        if (!directoryId || !mongoose.isValidObjectId(directoryId)) {
            return res.status(400).json({ message: "No directory ID provided or ID is invalid" });
        }

        const directory = await Directory.findOne({
            _id: directoryId,
            userId: user._id,
        }).lean();

        if (!directory) {
            return res.status(404).json({ message: "Directory not found" });
        }

        const files = await File.find({ _id: { $in: directory.files || [] } }, "name").lean();
        const directories = await Directory.find({ _id: { $in: directory.directories || [] } }, "name").lean();

        res.json({ ...directory, files, directories });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
        next(err);
    }
}

export const createDirectory = async (req, res, next) => {
    try {
        const user = req.user;
        const parentDirId = req.params.parentDirId || user.rootDirId.toString();

        if (!parentDirId || !mongoose.isValidObjectId(parentDirId)) {
            return res.status(400).json({ message: "Invalid parent directory ID or does not exist." });
        }

        const name = String(req.headers.dirname || "New Folder").trim();
        if (!name) {
            return res.status(400).json({ message: "Folder name is required" });
        }

        const parentDir = await Directory.findOne({
            _id: parentDirId,
            userId: user._id,
        });

        if (!parentDir) {
            return res.status(404).json({ message: "Parent directory not found!" });
        }

        const newDir = new Directory({
            name,
            userId: user._id,
            parentDirId: parentDir._id,
            files: [],
            directories: [],
        });

        await newDir.save();
        parentDir.directories.push(newDir._id);
        await parentDir.save();

        res.status(201).json({ message: "Directory created!", id: newDir._id });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
        next(err);
    }
}

export const renameDirectory = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { newDirName } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid directory ID" });
        }

        if (!newDirName?.trim()) {
            return res.status(400).json({ message: "New directory name is required" });
        }

        const directory = await Directory.findById(id);
        if (!directory) {
            return res.status(404).json({ message: "Directory not found!" });
        }

        if (directory.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Forbidden" });
        }

        directory.name = newDirName.trim();
        await directory.save();

        res.json({ message: "Directory renamed!" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
        next(err);
    }
}

export const deleteDirectory = async (req, res, next) => {
    try {
        const id = req.params.id;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid directory ID" });
        }

        const dir = await Directory.findById(id).lean();
        if (!dir) {
            return res.status(404).json({ message: "Directory not found!" });
        }

        if (dir.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Forbidden" });
        }

        if (dir.parentDirId === null) {
            return res.status(400).json({ message: "Root directory cannot be deleted" });
        }

        await deleteDirectoryRecursively(dir._id);

        if (dir.parentDirId) {
            const parentDir = await Directory.findById(dir.parentDirId);
            if (parentDir) {
                parentDir.directories = parentDir.directories.filter(
                    (childId) => childId.toString() !== dir._id.toString()
                );
                await parentDir.save();
            }
        }

        res.json({ message: "Directory deleted!" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
        next(err);
    }
}