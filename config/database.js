import mongoose from "mongoose";

const connectDB = async ()=>{
    await mongoose.connect(process.env.MONGODB);
    console.log("connected to mongoDb Successfully");
} 

export default connectDB; 