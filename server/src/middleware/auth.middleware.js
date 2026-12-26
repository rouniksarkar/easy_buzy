import jwt from "jsonwebtoken"
import User from "../models/user.models.js";

async function authMiddleware(req, res, next) {

    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("role profileStatus");
        if (!user) return res.status(401).json({ message: "Unauthorized" });
        if (user.profileStatus === "suspended") {
            return res.status(403).json({ message: "Account suspended" });
        }
        req.user = { id: decoded.id, role: user.role };
        next();
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized" });
    }
}

export default authMiddleware;