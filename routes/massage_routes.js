import express from "express";
import { GetMessage , sendMessage } from "../controller/messagecontroller.js";
import authUserMiddleware from "../middleware/authUserMiddleware.js";
const massageRouter = express.Router();

//massageRoute.use(authUserMiddleware);
 
massageRouter.post("/sendMessage",authUserMiddleware, sendMessage )
massageRouter.post("/sendMessage/:chatId",authUserMiddleware, sendMessage )
massageRouter.get("/GetMessage/:chatId",authUserMiddleware, GetMessage )
// massageRouter.post("/signup", signup )
// massageRouter.get("/profile", profile )

export default massageRouter;