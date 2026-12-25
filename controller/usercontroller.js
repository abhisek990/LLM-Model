import User from "../Model/userSchema.js"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import Chat from "../Model/chatSchema.js";
import Message from "../Model/massageSchema.js";
import authUserMiddleware from "../middleware/authUserMiddleware.js";

const CreateToken = (id, email) => {
    const Token = jwt.sign({ id, email }, process.env.JWT_SECRET, { expiresIn: "1h" });
    return Token;
}

const cookieOptions = {
    httpOnly: true,
    secure: false,
    maxAge: 60 * 60 * 1000
}




export const signup = async (req, res) => {
    try {
        const { name, age, email, password } = req.body;

        if (!email || !name || !password) {
            return res.status(400).json({
                message: "email,name, password or some other detailes are missing ;"
            })
        }
        const isPresent = await User.findOne({ email });
        if (isPresent) {
            return res.status(400).json({
                message: "This email id is already present ;"
            })

        }
        const hashPassword = await bcrypt.hash(password, 12);
        const Usercreated = await User.create({
            name,
            email,
            age,
            password: hashPassword
        });


        const Token = CreateToken(Usercreated._id, email);
        res.cookie("token", Token, cookieOptions);

        res.status(201).json({
            message: "User created SuccessFully",
            name,
            age,
            email
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Internal Server error"
        })

    }
}


export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
           return res.status(400).json({
                message: "Email, password or other details are missing;"
            })
        }
        const USerALreadypresent = await User.findOne({ email })
        if (!USerALreadypresent) {
           return res.status(400).json({
                message: "This email id not present;"
            })
        }
        const isMatched = await bcrypt.compare(password, USerALreadypresent.password);
        if (!isMatched) {
          return  res.status(400).json({ message: "Invalid Credential" });
        }

        const token = CreateToken(USerALreadypresent._id, email);
        res.cookie("token", token, cookieOptions)

           return res.status(200).json({
        message:"User logedin successfully;",
        name:USerALreadypresent.name,
        age:USerALreadypresent.age,
        email:USerALreadypresent.email,
        
    })
    }
    catch (err) {
        console.log(err);
       return res.status(500).json({
            message: "Internal Server error"
        })

    }


}

export const logout = async (req, res) => {
    res.clearCookie("token",{ httpOnly: true,
    secure: false})

    res.status(200).json({message:"User logged out successfully"});
}



export const profile = async(req,res)=>{
    try{
        // profile ki informat send karo
        // Database ke andar call kari padegi, us user ko search, _id, email
        res.status(200).json({
            name:req.user.name,
            age: req.user.age,
            usage: req.user.usage,
            email: req.user.email
        })

    }
    catch(err){

        console.log(err);
         res.status(500).json({
            message: "internal Server error"
        })
    }
}



export const deleteaccount = async (req,res)=>{
    try{
        const userId = req.user._id;
        const chats =await Chat.find({userId});
        const chatIds = chats.map(chat=>chat._id)
        // const message = await Message.deleteMany({chatId: {$in: chatIds}})
                const message = await Message.deleteMany({userId})
        const chatdelete = await Chat.deleteMany({userId})
        const userdelete = await User.deleteOne({_id:userId})
           return res.status(200).json({
            message: "Account deleted successfully"
        });
    }
    catch(err){
        res.status(500).json({
            message:"Internal server error"
        })
    }
}