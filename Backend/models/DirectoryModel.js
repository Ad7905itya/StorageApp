import mongoose from "mongoose";
import { DirectorySchema } from "../schema/DirectorySchema.js";

const Directory = mongoose.models.Directory || mongoose.model("Directory", DirectorySchema);
export default Directory;
