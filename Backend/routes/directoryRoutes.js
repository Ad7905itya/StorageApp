import express from "express";
import {
  createDirectory,
  deleteDirectory,
  getDirectoryById,
  renameDirectory
} from "../controllers/directoryController.js";

const router = express.Router();

router.get("{/:id}", getDirectoryById);
router.post("{/:parentDirId}", createDirectory);
router.patch("/:id", renameDirectory);
router.delete("/:id", deleteDirectory);

export default router;
