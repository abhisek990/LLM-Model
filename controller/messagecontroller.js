import mongoose from "mongoose";
import Message from "../Model/massageSchema.js";
import Chat from "../Model/chatSchema.js";
import { builtmessageforai } from "../utils/chatContext.js";
import { generateResponse } from "../service/openRouterService.js";
import {
  resetUsageIfNeeded,
  hasTokenLimitReached,
  addUserTokenUsage,
} from "../utils/userUsages.js";
import { addChatTokenUsage } from "../utils/tokenUsage.js";

export const GetMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const chats = await Chat.findOne({ _id: chatId, userId: req.user._id });
    if (!chats) {
      return res.status(404).json({
        Message: "THis data is not avelable ;"
      })
    }
    const messages = await Message.find({ chatId: chats._id, }).sort({ updatedAt: 1 });
    if (!messages) {
      return res.status(404).json({
        Message: "THis data is not avelable ;"
      })
    }

    res.status(200).json({
      message: "Your all messages are here",
      msg: messages
    })
  }
  catch (Err) {
    console.log(Err);
    res.status(500).json({
      message: "Internal server error;"
    })
  }
}

// export const sendMessage = async (req, res) => {
//     try {
//         const { chatId } = req.params;
//         const { content } = req.body;

//         //   if (!chatId) 
//         //     {
//         //         res.status(404).json({
//         //             message: "chatId not found"
//         //         })
//         //     }

//         if (!content || content.trim() === "") {
//           return  res.status(404).json({
//                 message: "Data not found"
//             })
//         }
//         const chat = await Chat.findOne({ chatId: chatId, userId: req.user._id })

//         //    if (!chat) 
//         //     {
//         //         res.status(404).json({
//         //             message: "chat not found"
//         //         })
//         //     }

//         const messagecreate = await Message.create(
//             ({
//                 userId: req.user._id,
//                 chatId: chatId,
//                 role: "user",
//                 content: content,
//                // model
//               // userId:req.user._id
//             }))

//         const dummyAnswar = "sab changa si "

//         const aimassagestore = await Message.create
//         ({ 
//             userId: req.user._id, 
//             chatId: chatId, 
//             role: "assistant", 
//             content: dummyAnswar ,
//             //userId:req.user._id
//         })
//     }
//     catch (Err) {
//         console.log(Err);
//         res.status(500).json
//         ({ 
//             message: "Internal server error" 
//         })
//     }
// }




export const sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { content, model } = req.body;

    // 1. Validate message content
    if (!content || content.trim() === "") {
      return res.status(400).json({
        message: "Message content is required"
      });
    }
  await resetUsageIfNeeded(req.user);

    if (hasTokenLimitReached(req.user)) {
      return res.status(429).json({
        message: "Token limit reached. Please try after some time.",
        usage: req.user.usage,
      });
    }
    let chat;

    // 2. Existing chat case
    if (chatId) {
      // Check valid MongoDB ObjectId
      if (!mongoose.Types.ObjectId.isValid(chatId)) {
        return res.status(400).json({
          message: "Invalid chat id"
        });
      }

      chat = await Chat.findOne({
        _id: chatId,
        userId: req.user._id
      });

      if (!chat) {
        return res.status(404).json({
          message: "Chat not found"
        }); 
      }
    }

    // 3. New chat case
    else {
      if (!model) {
        return res.status(400).json({
          message: "Model is required for new chat"
        });
      }

      chat = await Chat.create({
        userId: req.user._id,
        model,
        topic: content.trim().slice(0, 40)
      });
    }

    // 4. Save user message


    // 5. Dummy AI reply for now
    // Later we will replace this with OpenRouter response
    // const aiReply = "AI reply will come here later.";

    
        const userMessage = await Message.create({
      chatId: chat._id,
      role: "user",
      content: content.trim(),
      userId: req.user._id
    });

    const oldmessages = await Message.find({ chatId: chat._id ,})

      .sort({ createdAt: 1 })
      .skip(chat.summarizedTillMessageNumber);


    const MessageForAi = builtmessageforai({ chat, oldmessages, currentMessage: content.trim() });

    const {aiReply,usage} =await generateResponse(chat.model,MessageForAi,)
    


    // 6. Save assistant message
    const assistantMessage = await Message.create({
      chatId: chat._id,
      role: "assistant",
      content: aiReply,
      userId: req.user._id,
      usage,
    });

    // 7. Update chat metadata
    chat.messageCount += 2;

    // If topic is still default, update it from first message
    if (chat.topic === "New Chat") {
      chat.topic = content.trim().slice(0, 40);
    }

    await addChatTokenUsage(chat, usage);
    await addUserTokenUsage(req.user, usage.totalTokens);

    res.status(201).json({
      message: "Message sent successfully",
      chatId: chat._id,
      reply: aiReply,
      usage,
      userMessage,
      assistantMessage,
    });

  updateSummaryIfNeeded(chat._id);

  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Internal server error"
    });
  }
};