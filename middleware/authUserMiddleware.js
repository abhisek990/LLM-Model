import jwt from "jsonwebtoken"
import User from "../Model/userSchema.js"

 const authUserMiddleware = async (req,res,next)=>{
    try{
        const token =req.cookies.token;
        if(!token){
           return res.status(401).json({
                message:"You need to login first"
            })
        }
        const payload = jwt.verify(token,process.env.JWT_SECRET);
        const userexit = await User.findById(payload.id);
        if(!userexit){
          return  res.status(404).json({
                message:"User does not exitst"
            })
        }
        req.user = userexit;
        next();
    }
    // catch(Err){
    //     console.log(Err);
    //    return res.status(401).json({message:"poternal Server Error"});
    // }

    catch (Err) {
    console.log("AUTH ERROR:", Err);
    return res.status(401).json({
        message: Err.message
    });
}
}

export default authUserMiddleware;