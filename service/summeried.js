import User from "../Model/userSchema";
import Chat from "../Model/chatSchema";
import Message from "../Model/massageSchema";
import { generateResponse } from "./openRouterService";
import { date } from "zod/v4";

const SUMMARY_CHUNK_SIZE = 20;


export const updatesummeryifneeded = async (chatId) => {
    const chat = await Chat.findById(chatId);
}
if (!chat) return;
const unsummeried = chat.messagecount - chat.summarizedTillMessageNumber;
if (unsummeried < SUMMARY_CHUNK_SIZE) {
    return;
}
const countmessage = await Message.find({ chatid: chat_id })
    .sort({ createAt: 1 })
    .skip( chat.summarizedTillMessageNumber )
    .limit(SUMMARY_CHUNK_SIZE)

if (countmessage.length == 0)
    return;

const massage = [
    { 
             role: "system",
             content: "You are a chat summarization assistant. Summarize the conversation concisely while preserving important facts, decisions, preferences, context, and unresolved questions.", 
    },
    {     
            role: "user",
            content: `Previous chat summary: ${chat.summary || "No previous summary exists."}`, 
    },
...countmessage.map((msg) => ({
            role: msg.role,
            content: msg.content,
})),
{           
            role: "user",
            content: "Update the previous summary using these new messages. Return only the updated summary.", },
]


const { aiReply, usage } = await generateResponse({
    model: chat.model,
    messages: massage,
});

chat.summery = aiReply;
chat.summeryupdateAt = new Date();
chat.summarizedTillMessageNumber += countmessage.length;

chat.usage.prompToken += usage.prompToken;
chat.usage.completionToken += usage.completionToken;
chat.usage.totalToken += usage.totalToken;

await chat.save();

const user = await User.findById(chat.userId)
user.usage.tokenUsed = usage.totalToken;
user.usage.totalTokenUsed = usage.totalToken;
await user.save();
