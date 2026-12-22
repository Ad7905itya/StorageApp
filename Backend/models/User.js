import mongoose from "mongoose";
import { user as UserSchema } from "../schema/UserSchema.js";

const User = mongoose.models.User || mongoose.model("User", UserSchema);
export default User;
