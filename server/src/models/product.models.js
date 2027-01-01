import mongoose from "mongoose";

const productSchema = new mongoose.Schema({

    supplierId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    name:{
        type:String,
        required:true
    },
    description:{
        type:String,
        required:true
    },
    price:{
        type:Number,
        required:true
    },
    quantity:{
        type:Number,
        required:true
    },
    category:{
        type:String,
        required:true
    },
    image:{
        type:String,
        requird:true,
        default:""
    },
    MOQ:{
        type:Number,
        required:true,
        min:1
    },
    unit:{
        type:String,
        required:true,
        default:""
    },
    status:{
        type:String,
        enum:["Available","Not Available"],
        default:"Available"
    },
    offer: { price: Number, endsAt: Date }
},{
    timestamps:true
})

const Product = mongoose.model("Product",productSchema);

export default Product;