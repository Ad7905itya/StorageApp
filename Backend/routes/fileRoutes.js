import express from "express";
import { createFile, deleteFile, getFile, renameFile } from "../controllers/fileController.js";

const router = express.Router();

router.post("{/:parentDirId}", createFile);
router.get("/:id", getFile);
router.patch("/:id", renameFile);
router.delete("/:id", deleteFile);

export default router;
