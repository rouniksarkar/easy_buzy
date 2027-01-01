import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        type: {
            type: String,
            enum: [
                "PURCHASE_REQUEST",
                "REQUEST_ACCEPTED",
                "REQUEST_REJECTED",
                "REQUEST_CANCELED",
                "PAYMENT_SUCCESS",
                "ORDER_CREATED",
                "ORDER_PROCESSING",
                "ORDER_SHIPPED",
                "ORDER_DELIVERED",
                "ORDER_CANCELLED",
                "PRODUCT_OFFER"
            ],
            required: true
        },

        title: {
            type: String,
            required: true
        },

        message: {
            type: String,
            required: true
        },

        relatedId: {
            type: mongoose.Schema.Types.ObjectId
        },

        relatedType: {
            type: String,
            enum: [
                "PurchaseRequest",
                "Order",
                "Payment",
                "Product"
            ]
        },

        isRead: {
            type: Boolean,
            default: false
        },
        dedupeKey: { type: String },
    },
    {
        timestamps: true
    }
);

notificationSchema.index({ dedupeKey: 1 }, { unique: true, sparse: true });
notificationSchema.index({ recipient: 1, createdAt: -1 });

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

export default Notification;