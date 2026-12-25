import openrouter from "../config/openrouter.js";

export const generateResponse = async (model , messages) => {
  const completion = await openrouter.chat.send({
    
  chatRequest: {
     model,
     messages,
   },
 });

//   if (completion instanceof ReadableStream) {
//   throw new Error('Expected a non-streaming response');
// }

 const aiReply = completion.choices[0]?.message?.content;


  if (!aiReply) {
    throw new Error("AI response is empty");
  }

  const promptTokens = completion.usage?.promptTokens || 0;
  const completionTokens = completion.usage?.completionTokens || 0;
// const totalTokens = response.usage?.total_tokens;


  return {
    aiReply,
    usage: {
      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens,
    },
  };
};


// import openRouter from "../config/openRouter.js";
//  export const generateResponse = async ({ model, messages }) =>
//    { const completion = await openRouter.chat.send({
//      chatRequest: { model, messages, }, }); 
//      const aiReply = completion.choices[0]?.message?.content;
//       if (!aiReply)
//          { 
//           throw new Error("AI response is empty");
//          } 
//          const promptTokens = completion.usage?.promptTokens || 0;
//           const completionTokens = completion.usage?.completionTokens || 0;
//            return { aiReply,
//              usage: {
//                promptTokens,
//                 completionTokens,
//                  totalTokens: promptTokens + completionTokens, 
//                 }, 
//               }; 
 //           };

