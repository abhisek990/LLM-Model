import Chat from "../Model/chatSchema.js";
import Message from "../Model/massageSchema.js";
import authUserMiddleware from "../middleware/authUserMiddleware.js";

export const GetRecentChat = async (req, res) => {
    try {
        const chats = await Chat.find({ userid: req.user_id }).select("topic updateAt").sort({ updateAt: -1 }).limit(20);
        if(!chats)
        {
           return res.status(500).json({
            Message: "There is no chat;"
        })  
        }
        res.status(200).json({
            Message: "Your all recent chats",
            chats
        })
    }

    catch (err) {
        console.log(err);
        res.status(500).json({
            Message: "Internal Server Error;"
        })
    }
}
export const GetSingleChat = async (req, res) => {
    try {     
        const { chatId } = req.params;
        const chat = await Chat.findOne({ _id: chatId, userId: req.user._id })
        if (!chat) {
           return res.status(404).json({
                Message: "Sorry we don't find data;"
            })
        }
        res.status(200).json({
            chatId: chat._id,
            userId: chat.userId,
            topic: chat.topic
        })
    }
    catch (err) {
        res.status(500).json({
            Message: "Internal Server Error;"
        })
    }
}

export const Createchat = async (req , res) => {
    try {
              
        const {model} = req.body;
        // opus4.8 , sol4.2 , fkljhewqoi
        if(!model){
            return res.status(400).json({
                messages: "Model name is missing"
            })
        }


        const chats = await Chat.create
        ({  
            userId:req.user._id,
            model:model
        })

        res.status(201).json({
            chatId: chats._id,
            userId: req.user._id,
            model,
            topic: chats.topic,
            createdAt:chats.createdAt
        })
    }

    catch (err) {
         console.log(err);
         res.status(500).json({
            Message: "poternal Server Error"
        })
    }
}


export const deletechat = async (req, res)=>{
    try {
        const { chatId } = req.params;
        const chats = await Chat.findOne({ _id: chatId, userId: req.user._id })

        if (!chats) {
          return  res.status(404).json({
                Message: "Sorry we can not find the data"
            })
        }

        await Message.deleteMany({ chatId: chats._id });

        await Chat.deleteOne({ _id: chatId });
        res.status(200).json
        ({
            message:"Your chat deleted successfully"
        })
    }

    catch (err) {
        console.log(err)
        return res.status(500).json({
          
            Message: "Internal Server Error;"
        })
    }
}