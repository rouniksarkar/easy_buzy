import jwt from "jsonwebtoken"
import { getAuthUser } from "../services/authCache.service.js";

async function authMiddleware(req, res, next) {

    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    // a database error here goes to Express as a 500, not a logout
    const user = await getAuthUser(decoded.id);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    if (user.profileStatus === "suspended") {
        return res.status(403).json({ message: "Account suspended" });
    }

    req.user = { id: decoded.id, role: user.role };
    next();
}

export default authMiddleware;