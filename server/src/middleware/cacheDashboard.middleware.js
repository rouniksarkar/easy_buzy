import { dashboardKey, readDashboard, writeDashboard } from "../services/dashboardCache.service.js";

// use after authMiddleware and authorize
const cacheDashboard = (scopeOf) => async (req, res, next) => {
    const key = await dashboardKey(scopeOf(req), req.path);
    if (!key) return next();

    const cached = await readDashboard(key);
    if (cached) return res.set("X-Cache", "HIT").json(cached);

    res.set("X-Cache", "MISS");
    const send = res.json.bind(res);
    res.json = (body) => {
        if (res.statusCode === 200) writeDashboard(key, body);
        return send(body);
    };
    next();
};

export default cacheDashboard;