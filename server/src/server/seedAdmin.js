import "dotenv/config";
import mongoose from "mongoose";
import User from "./src/models/user.models.js";

const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

await mongoose.connect(MONGO_URI);

if (await User.exists({ role: "admin" })) {
    console.log("Admin already exists");
} else {
    await User.create({ username: "admin", email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: "admin" });
    console.log("Admin created");
}

await mongoose.disconnect();