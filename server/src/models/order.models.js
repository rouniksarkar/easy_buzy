import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
    {
        purchaseRequest: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PurchaseRequest",
            required: true,
            unique: true
        },

        wholesaler: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        supplier: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true
                },
                quantity: {
                    type: Number,
                    required: true
                },
                price: { 
                    type: Number, 
                    required: true, 
                    min: 0 
                },
                total: { 
                    type: Number, 
                    required: true, 
                    min: 0 
                }
            }
        ],

        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: [
                "PROCESSING",
                "SHIPPED",
                "DELIVERED",
                "CANCELLED"
            ],
            default: "PROCESSING"
        },

        paymentStatus: {
            type: String,
            enum: ["PAID","REFUNDED"],
            default: "PAID"
        },
        shippedAt: Date,
        deliveredAt: Date
    },
    {
        timestamps: true
    }
);

orderSchema.index({createdAt:-1});

const Order = mongoose.model("Order", orderSchema);

export default Order;