import mongoose from "mongoose";
import { FilesSchema } from "../schema/FilesSchema.js";

const File = mongoose.models.File || mongoose.model("File", FilesSchema);
export default File;
