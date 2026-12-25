const system_prompt = `
You are a helpful AI assistant.
Answer the user's question clearly and accurately.
If the user asks for code, provide clean and practical code.
If the user asks for explanation, explain in a simple and structured way.
If you are unsure, say that you are unsure instead of guessing.
Dont use abusive language, if user ask question related to something which
can harm other, dont answer it.
`;




export const builtmessageforai = ({chat,oldmessages, currentMessage})=>{
    const message=[
        {
            role:"system",
            content:system_prompt
        }
    ]
    if(chat.summery  && chat.summery!="")
    {
        message.push({
            role:"system",
            content:`Your previos chat summery are ${chat.summery}`
        })
    }
    for(const msg of oldmessages){
    message.push({
        role:msg.role,
        content:msg.content

    })
}

message.push({
    role:"user",
    content:currentMessage
})
return message;
}