import "dotenv/config";
// import dotenv from "dotenv";
// dotenv.config();
import express from "express";
import openrouter from "./config/openrouter.js";  

import connectDB from "./config/database.js";
import userRouter from "./routes/user_routes.js";
import chatrouter from "./routes/chat_routes.js";
import massageRouter from "./routes/massage_routes.js";
import cookieParser from "cookie-parser";
import dns from "dns";

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use("/user",userRouter);
app.use("/chat",chatrouter);
app.use("/massage", massageRouter);


const startserver =async ()=>{
    try{
        await connectDB();
        console.log("server is connected");
        app.listen( process.env.PORT,()=>{
            console.log(`database is connected to  ${process.env.PORT} port`);
        })
    }
   catch(err){
    console.log("Database connection failed:");
    console.log(err);
}
}

startserver();