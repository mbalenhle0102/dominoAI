import { GoogleGenAI, Chat, Content, Part } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { Message } from "../types";

let chatSession: Chat | null = null;
let genAI: GoogleGenAI | null = null;

const getClient = (): GoogleGenAI => {
  if (!genAI) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is missing from environment variables");
      throw new Error("API Key not found");
    }
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
};

export const initializeChat = async (historyMessages: Message[] = []): Promise<Chat> => {
  const ai = getClient();
  
  // Convert custom Message[] to Gemini Content[]
  // Filter out system/error messages or initial greetings if we don't want them in context
  const history: Content[] = historyMessages
    .filter(msg => !msg.isError && msg.id !== 'init-1') // Skip init greeting and errors
    .map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content } as Part]
    }));

  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7, // Balance between creativity and factual accuracy
    },
    history: history
  });
  return chatSession;
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
  try {
    if (!chatSession) {
      await initializeChat();
    }
    
    if (!chatSession) {
        throw new Error("Failed to initialize chat session.");
    }

    const result = await chatSession.sendMessage({ message });
    return result.text || "I'm sorry, I couldn't generate a response at this time.";
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    // Attempt recovery on next turn by clearing session
    chatSession = null;
    return "I encountered an error while processing your request. Please check your connection and try again.";
  }
};

export const resetChat = () => {
  chatSession = null;
};
