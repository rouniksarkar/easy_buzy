import Product from "../models/product.models.js";
import { clearDashboards } from "../services/dashboardCache.service.js";
import Order from "../models/order.models.js";
import PurchaseRequest from "../models/purchaseRequest.model.js";
import Conversation from "../models/conversation.model.js";
import { createNotification } from "../services/notification.service.js";


async function createProductController(req, res) {

    try {
        const body = req.body

        const requiredFields = [
            "name",
            "description",
            "price",
            "quantity",
            "category",
            "MOQ",
            "unit",
            "status",
        ]

        const missingFields = requiredFields.filter(
            field => body[field] === undefined || body[field] === null || body[field] === ""
        );

        if (missingFields.length > 0) {
            return res.status(400).json({
                error: `Missing required fields: ${missingFields.join(', ')}`
            });
        }

        const product = await Product.create({
            supplierId: req.user.id,
            name: body.name,
            description: body.description,
            price: body.price,
            quantity: body.quantity,
            category: body.category,
            image: body.image || "",
            MOQ: body.MOQ,
            status: body.status,
            unit: body.unit,
        })

        await clearDashboards({ supplier: product.supplierId });

        return res.status(201).json({
            message: "Product created successfully!",
            product
        })

    } catch (error) {
        console.error("Error on creating product", error);
        return res.status(500).json({ error: "Something went wrong" });
    }

}


async function getProductsController(req, res) {

    try {

        const { supplierId } = req.query;

        let filter = {};

        if (req.user.role === "supplier") {
            filter.supplierId = req.user.id
        }
        else if (supplierId) {
            filter.supplierId = supplierId
        }

        const products = await Product.find(filter);

        if (products.length === 0) {
            return res.status(404).json({ message: "Products not found!" });
        }

        return res.status(200).json({ message: "Products fetch successfully!", products })
    } catch (error) {
        console.error("Error on products fetching", error);
        return res.status(500).json({ error: "Something went wrong" });
    }

}

async function getOneProductController(req, res) {

    try {
        const { id } = req.params;

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found!"
            });
        }

        return res.status(200).json({ message: "Product fetched!", product })
    } catch (error) {
        console.error("Error on product fetching", error);
        return res.status(500).json({ error: "Something went wrong" });
    }

}

async function updateProductController(req, res) {

    try {
        const { id } = req.params;

        const body = req.body;

        let product;

        const updateProduct = {
            name: body.name,
            description: body.description,
            price: body.price,
            quantity: body.quantity,
            category: body.category,
            ...(body.image !== undefined && { image: body.image }),
            MOQ: body.MOQ,
            unit: body.unit,
            status: body.status
        }

        if (req.user.role === "admin") {
            product = await Product.findByIdAndUpdate(
                id,
                updateProduct,
                {
                    returnDocument: 'after',
                    runValidators: true
                }
            )
        } else {
            product = await Product.findOneAndUpdate({
                _id: id,
                supplierId: req.user.id
            },
                updateProduct,
                {
                    returnDocument: 'after',
                    runValidators: true
                }
            );
        }

        if (!product) {
            return res.status(404).json({
                message: "Product not found or you are not authorized"
            });
        }

        await clearDashboards({ supplier: product.supplierId });

        return res.status(200).json({ message: "Products updated successfully!", product })
    } catch (error) {
        console.error("Error on product updating", error);
        return res.status(500).json({ error: "Something went wrong" });
    }
}

async function deleteProductController(req, res) {

    try {
        const { id } = req.params;

        let product;

        if (req.user.role === "admin") {
            product = await Product.findByIdAndDelete(id);
        } else {
            product = await Product.findOneAndDelete({
                _id: id,
                supplierId: req.user.id
            });
        }

        if (!product) {
            return res.status(404).json({
                message: "Product not found or you are not authorized"
            });
        }

        await clearDashboards({ supplier: product.supplierId });

        return res.status(200).json({ message: "Products deleted successfully!", product })
    } catch (error) {
        console.error("Error on product deleting", error);
        return res.status(500).json({ error: "Something went wrong" });
    }
}

async function createOfferController(req, res) {
    try {
        const discount = Number(req.body?.discountPercent);
        const days = Number(req.body?.days);
        if (!(discount >= 1 && discount <= 90) || !(days >= 1 && days <= 30)) {
            return res.status(400).json({ message: "Discount must be 1-90% and days 1-30" });
        }

        const supplier = req.user.id;
        const product = await Product.findOne({ _id: req.params.id, supplierId: supplier });
        if (!product) return res.status(404).json({ message: "Product not found!" });

        product.offer = {
            price: Math.round(product.price * (100 - discount)) / 100,
            endsAt: new Date(Date.now() + days * 86400000)
        };
        await product.save();

        const lists = await Promise.all(
            [Order, PurchaseRequest, Conversation].map(m => m.distinct("wholesaler", { supplier }))
        );
        const customers = [...new Set(lists.flat().map(String))];

        await Promise.all(customers.map(recipient => createNotification({
            recipient,
            type: "PRODUCT_OFFER",
            title: "New offer",
            message: `${discount}% off ${product.name} for ${days} day(s).`,
            relatedId: product._id,
            relatedType: "Product",
            dedupeKey: `offer-${product._id}-${product.offer.endsAt.getTime()}-${recipient}`
        })));

        return res.status(201).json({ message: "Offer created!", product, notified: customers.length });
    } catch (error) {
        return res.status(500).json({ message: "Failed to create offer", error: error.message });
    }
}

export { createProductController, getProductsController, getOneProductController, updateProductController, deleteProductController, createOfferController }

