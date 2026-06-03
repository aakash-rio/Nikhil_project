import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const geminiService = {
  async generateEmail(context: string): Promise<string> {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(`You are a professional business assistant. Generate a professional email based on the following context: ${context}. Return only the email body.`);
    const response = await result.response;
    return response.text() || "Failed to generate email.";
  },

  async generateProposal(requirements: string): Promise<string> {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(`Generate a detailed project proposal based on these requirements: ${requirements}. Use markdown formatting with sections for Overview, Deliverables, Timeline, and Pricing.`);
    const response = await result.response;
    return response.text() || "Failed to generate proposal.";
  },

  async summarizeMeeting(transcript: string): Promise<{ summary: string; actionItems: string[]; tasks: any[] }> {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      }
    });
    
    // We can't easily pass responseSchema in all versions/models of @google/generative-ai without checks, 
    // so we'll just ask for JSON and parse it.
    const result = await model.generateContent(`Summarize this meeting transcript: ${transcript}. Provide a summary, a list of action items, and identify potential tasks. Respond in JSON format with keys: summary (string), actionItems (string array), and tasks (array of {title, description} objects).`);
    const response = await result.response;
    const text = response.text();
    
    try {
      // Find JSON block if AI wrapped it in markdown
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? jsonMatch[0] : text;
      return JSON.parse(jsonStr);
    } catch (e) {
      console.error("AI parse error:", e);
      return { summary: "Error parsing summary", actionItems: [], tasks: [] };
    }
  },

  async assistantChat(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]): Promise<string> {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      systemInstruction: "You are Nichekala Assistant, an intelligent CRM and workspace helper. You help users manage leads, tasks, and projects. You are professional, concise, and helpful.",
    });

    const result = await model.generateContentStream({
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
    });

    let fullText = "";
    for await (const chunk of result.stream) {
      fullText += chunk.text();
    }
    return fullText;
  }
};
