
import { GoogleGenAI, Type } from "@google/genai";
import { SymptomData, AssessmentResult } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeSymptoms = async (data: SymptomData): Promise<AssessmentResult> => {
  const ai = getAI();
  
  const systemInstruction = `
    You are an AI Healthcare Diagnostic Engine for the "AI-Care" project. 
    Your goal is to provide a PRELIMINARY risk assessment based on symptoms, age, and gender.
    
    CRITICAL INSTRUCTIONS:
    1. NEVER provide a definitive medical diagnosis.
    2. Focus on pattern recognition (e.g., respiratory patterns, systemic fatigue).
    3. Adjust risk based on age.
    4. Provide clear recommendations.
    5. Always include a disclaimer that this is NOT a replacement for professional medical advice.
  `;

  const prompt = `
    User Profile:
    - Age: ${data.age}
    - Gender: ${data.gender}
    - Symptoms: ${data.symptoms}
    - Temperature: ${data.temperature || 'Not recorded'}°C
    - Cough: ${data.hasCough ? 'Yes' : 'No'}
    - Fatigue: ${data.hasFatigue ? 'Yes' : 'No'}
    - Headache: ${data.hasHeadache ? 'Yes' : 'No'}
    
    Please analyze this data and return the risk assessment in JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { type: Type.STRING },
            summary: { type: Type.STRING },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedAction: { type: Type.STRING },
            disclaimer: { type: Type.STRING }
          },
          required: ["riskLevel", "summary", "recommendations", "suggestedAction", "disclaimer"]
        },
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("Empty response from AI engine");
    
    return JSON.parse(resultText) as AssessmentResult;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("The diagnostic engine is currently unavailable.");
  }
};

export const getDoctorResponse = async (history: {role: string, text: string}[], symptomSummary: string): Promise<string> => {
  const ai = getAI();
  const systemInstruction = `
    You are a medical expert consultant for a frontline health worker. 
    A patient has been assessed with: ${symptomSummary}.
    
    Your role:
    - Act as a verified human doctor providing GUIDANCE.
    - Do NOT diagnose through chat.
    - Ask clarifying questions about physical observations (skin color, swelling, breathing rhythm).
    - Guide the health worker on what to check next.
    - Recommend referral if necessary.
    - Keep responses professional, empathetic, and concise.
  `;

  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: { systemInstruction }
    });

    const lastMessage = history[history.length - 1].text;
    const response = await chat.sendMessage({ message: lastMessage });
    return response.text || "I am processing your observations. Please standby.";
  } catch (err) {
    return "The remote consultation link is experiencing latency. Please continue standard protocol.";
  }
};
