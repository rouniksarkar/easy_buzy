import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
        sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        text: {
            type: String,
            required: [true, "Message is required"],
            trim: true,
            maxlength: [2000, "Message is too long"]
        },
        readAt: { type: Date, default: null }
    },
    { timestamps: true }
);

messageSchema.index({ conversation: 1, _id: -1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;