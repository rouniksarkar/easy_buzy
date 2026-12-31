import 'dotenv/config';
import { createServer } from "http";
import { initSocket } from "./src/socket.js";
import { startNotificationWorker } from "./src/workers/notification.worker.js";
import connectDB from "./db/configDB.js"
import { app } from "./src/app.js"

const PORT = process.env.PORT || 7000;

connectDB()
    .then(() => {
        const httpServer = createServer(app);
        const io = initSocket(httpServer);
        app.set("io", io);
        startNotificationWorker(io);
        httpServer.listen(PORT, () => {
            console.log(`server running on port ${PORT}`);
        })
    })
    .catch(() => {
        console.log("MongoDb connection fails!");
        process.exit(1);
    });

