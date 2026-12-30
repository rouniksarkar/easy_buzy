import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger.js";

const app = express()

app.use(express.json())
app.use(cookieParser())

app.use(cors(
    {
        origin: [
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:3000",
            // add url or ip
        ],
        credentials: true
    }
))

import imageKitRoutes from "./routes/imageKit.routes.js"

app.use("/api/imageKit",imageKitRoutes)

//authentication routes
import authRoutes from "./routes/user.routes.js"

app.use("/api/auth",authRoutes)

//product routes

import productRoutes from "./routes/product.routes.js"

app.use("/api/product",productRoutes)

// purchase order request routes

import purchaseRequestRoutes from "./routes/purchaseRequest.route.js"

app.use("/api/purchaseRequest",purchaseRequestRoutes)

// orders routes

import orderRoutes from "./routes/order.routes.js";

app.use("/api/orders",orderRoutes)

// notification 

import notificationRoutes from "./routes/notification.routes.js"

app.use("/api",notificationRoutes)

//contact

import contactRoutes from "./routes/contact.routes.js"

app.use("/api/contact",contactRoutes)

// chat

import chatRoutes from "./routes/chat.routes.js"

app.use("/api/chat",chatRoutes)

//dashboards

import adminRoutes from "./routes/admin.routes.js"
import supplierRoutes from "./routes/supplier.routes.js"
import wholesalerRoutes from "./routes/wholesaler.route.js"

app.use("/api/admin",adminRoutes)

app.use("/api/supplier",supplierRoutes)

app.use("/api/wholesaler",wholesalerRoutes)


app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));


export { app }