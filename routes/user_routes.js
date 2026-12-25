import express from "express";
import { login, signup, profile, logout, deleteaccount } from "../controller/userController.js";
import authUserMiddleware from "../middleware/authUserMiddleware.js"
const userRouter = express.Router();

userRouter.post("/login", login )
userRouter.post("/logout", logout )
userRouter.post("/signup", signup )
userRouter.get("/profile",authUserMiddleware, profile )
userRouter.delete("/deleteaccount",authUserMiddleware,deleteaccount);


export default userRouter;