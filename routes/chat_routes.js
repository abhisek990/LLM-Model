import express from "express";
import  authUserMiddleware  from "../middleware/authUserMiddleware.js";
import { GetRecentChat,GetSingleChat,Createchat,deletechat } from "../controller/chatcontroller.js";

const chatrouter = express.Router();

chatrouter.get("/GetRecentChat",GetRecentChat);
chatrouter.get("/:GetSingleChat",GetSingleChat);
chatrouter.post("/Createchat",authUserMiddleware, Createchat);
chatrouter.delete("/deletechat/:chatId",authUserMiddleware,deletechat);



export default chatrouter;

