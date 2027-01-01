// import express from "express"
// import authMiddleware from "../middleware/auth.middleware.js"
// import authorize from "../middleware/authorize.middleware.js"
// import { createProductController, deleteProductController, getOneProductController, getProductsController, updateProductController } from "../controllers/product.controller.js"

// const route = express.Router()

// route.post("/create-product",authMiddleware,authorize("supplier","admin"),createProductController)

// route.get("/get-products",authMiddleware,getProductsController)

// route.get("/get-one-product/:id",authMiddleware,getOneProductController)

// route.patch("/update-product/:id",authMiddleware,authorize("supplier","admin"),updateProductController)

// route.delete("/delete-product/:id",authMiddleware,authorize("supplier","admin"),deleteProductController)

// export default route;


import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

import {
    createOfferController,
    createProductController,
    deleteProductController,
    getOneProductController,
    getProductsController,
    updateProductController
} from "../controllers/product.controller.js";
import { offerLimit } from "../middleware/rateLimit.middleware.js";

const route = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Products
 *     description: Product management for suppliers, wholesalers and admins
 */

/**
 * @swagger
 * /api/v1/products/create-product:
 *   post:
 *     summary: Create a new product
 *     description: >
 *       Creates a new product. Only suppliers and admins can access this endpoint.
 *       The supplierId is automatically assigned from the authenticated user's ID.
 *     tags: [Products]
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - price
 *               - quantity
 *               - category
 *               - MOQ
 *               - unit
 *               - status
 *             properties:
 *               name:
 *                 type: string
 *                 example: Premium Basmati Rice
 *               description:
 *                 type: string
 *                 example: Premium quality long grain basmati rice.
 *               price:
 *                 type: number
 *                 example: 1200
 *               quantity:
 *                 type: number
 *                 example: 500
 *               category:
 *                 type: string
 *                 example: Grocery
 *               image:
 *                 type: string
 *                 example: https://example.com/rice.jpg
 *               MOQ:
 *                 type: number
 *                 example: 10
 *               unit:
 *                 type: string
 *                 example: kg
 *               status:
 *                 type: string
 *                 example: available
 *                 description: Product availability status.
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Missing required fields
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Only suppliers and admins can create products
 *       500:
 *         description: Something went wrong
 */
route.post(
    "/create-product",
    authMiddleware,
    authorize("supplier", "admin"),
    createProductController
);

/**
 * @swagger
 * /api/v1/products/get-products:
 *   get:
 *     summary: Get all products
 *     description: >
 *       Fetches products. Suppliers can only see their own products.
 *       Wholesalers can fetch all products or filter by supplierId.
 *       Admins can fetch all products or filter by supplierId.
 *     tags: [Products]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: supplierId
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter products by supplier MongoDB ID. Ignored for supplier users.
 *         example: 675a12345678901234567890
 *     responses:
 *       200:
 *         description: Products fetched successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       404:
 *         description: Products not found
 *       500:
 *         description: Something went wrong
 */
route.get(
    "/get-products",
    authMiddleware,
    getProductsController
);

/**
 * @swagger
 * /api/v1/products/get-one-product/{id}:
 *   get:
 *     summary: Get a single product by ID
 *     description: Fetches a product using its MongoDB ID.
 *     tags: [Products]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ID
 *         example: 675a12345678901234567890
 *     responses:
 *       200:
 *         description: Product fetched successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       500:
 *         description: Something went wrong
 */
route.get(
    "/get-one-product/:id",
    authMiddleware,
    getOneProductController
);

/**
 * @swagger
 * /api/v1/products/update-product/{id}:
 *   patch:
 *     summary: Update a product
 *     description: >
 *       Updates an existing product. Suppliers can update only their own products.
 *       Admins can update any product.
 *     tags: [Products]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Premium Basmati Rice
 *               description:
 *                 type: string
 *                 example: Updated product description
 *               price:
 *                 type: number
 *                 example: 1250
 *               quantity:
 *                 type: number
 *                 example: 600
 *               category:
 *                 type: string
 *                 example: Grocery
 *               image:
 *                 type: string
 *                 example: https://example.com/rice.jpg
 *               MOQ:
 *                 type: number
 *                 example: 15
 *               unit:
 *                 type: string
 *                 example: kg
 *               status:
 *                 type: string
 *                 example: available
 *     responses:
 *       201:
 *         description: Product updated successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Only suppliers and admins can update products
 *       404:
 *         description: Product not found or unauthorized
 *       500:
 *         description: Something went wrong
 */
route.patch(
    "/update-product/:id",
    authMiddleware,
    authorize("supplier", "admin"),
    updateProductController
);

/**
 * @swagger
 * /api/v1/products/delete-product/{id}:
 *   delete:
 *     summary: Delete a product
 *     description: >
 *       Deletes a product. Suppliers can delete only their own products.
 *       Admins can delete any product.
 *     tags: [Products]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ID
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Only suppliers and admins can delete products
 *       404:
 *         description: Product not found or unauthorized
 *       500:
 *         description: Something went wrong
 */
route.delete(
    "/delete-product/:id",
    authMiddleware,
    authorize("supplier", "admin"),
    deleteProductController
);

route.post("/offer/:id", authMiddleware, authorize("supplier"), offerLimit, createOfferController);

export default route;
