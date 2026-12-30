import mongoose from "mongoose";

// One conversation for each wholesaler + supplier pair
const conversationSchema = new mongoose.Schema(
    {
        wholesaler: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        supplier: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        lastMessage: { type: String, default: "" },
        lastMessageAt: { type: Date, default: Date.now }
    },
    { timestamps: true }
);

conversationSchema.index({ wholesaler: 1, supplier: 1 }, { unique: true });

const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;