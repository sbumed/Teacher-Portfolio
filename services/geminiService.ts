import { GoogleGenAI, Type, GenerateContentResponse, FunctionDeclaration } from "@google/genai";
import { TrainingRecord, TrainingType } from "../types";

// Initialize Gemini Client
// Note: API Key must be provided via process.env.API_KEY in the runtime environment
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const chatWithGemini = async (
  history: { role: string; parts: { text: string }[] }[],
  message: string
): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: "คุณคือผู้ช่วย AI สำหรับครูไทย หน้าที่ของคุณคือช่วยครูบันทึกการพัฒนาวิชาชีพ แนะนำเทคนิคการสอน และสรุปหัวข้อทางการศึกษา ตอบเป็นภาษาไทยอย่างสุภาพ เป็นกันเอง และกระชับ",
      },
      history: history.map(h => ({ role: h.role, parts: h.parts })),
    });

    const result: GenerateContentResponse = await chat.sendMessage({ message });
    return result.text || "ฉันไม่สามารถสร้างคำตอบได้ในขณะนี้";
  } catch (error) {
    console.error("Chat error:", error);
    return "ขออภัย เกิดข้อขัดข้องในการเชื่อมต่อ";
  }
};

export const scanCertificate = async (base64Image: string, mimeType: string): Promise<Partial<TrainingRecord>> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `Analyze this certificate image (which may be in Thai or English). Extract the following information in JSON format:
            - title (string): Name of the training or course.
            - organizer (string): Organization that issued the certificate.
            - date (string): Date of the training (YYYY-MM-DD format if possible, otherwise as on cert).
            - hours (number): Number of hours (estimate if not explicitly stated, default to 6).
            - type (string): Best guess category (Academic, Technology, Ethics, Pedagogy, Other).
            - summary (string): A short 1 sentence summary in Thai of what this certificate certifies.
            `
          }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            organizer: { type: Type.STRING },
            date: { type: Type.STRING },
            hours: { type: Type.NUMBER },
            type: { type: Type.STRING },
            summary: { type: Type.STRING },
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    const data = JSON.parse(text);
    
    // Map string type to Enum if possible
    let mappedType = TrainingType.OTHER;
    if (data.type) {
        const t = data.type.toLowerCase();
        if (t.includes('tech') || t.includes('เทคโนโลยี')) mappedType = TrainingType.TECHNOLOGY;
        else if (t.includes('acad') || t.includes('วิชาการ')) mappedType = TrainingType.ACADEMIC;
        else if (t.includes('ethic') || t.includes('คุณธรรม') || t.includes('จริยธรรม')) mappedType = TrainingType.ETHICS;
        else if (t.includes('pedagogy') || t.includes('teach') || t.includes('การสอน')) mappedType = TrainingType.PEDAGOGY;
    }

    return {
      title: data.title || "ไม่ระบุชื่อหลักสูตร",
      organizer: data.organizer || "ไม่ระบุหน่วยงาน",
      date: data.date || new Date().toISOString().split('T')[0],
      hours: data.hours || 6,
      type: mappedType,
      summary: data.summary || "",
    };
  } catch (error) {
    console.error("Scan error:", error);
    throw error;
  }
};

export const searchCourses = async (query: string): Promise<{text: string, chunks: any[]}> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `ค้นหาคอร์สเรียน หรือแหล่งข้อมูลการพัฒนาวิชาชีพครูที่เกี่ยวข้องกับ: "${query}". ให้ข้อมูลเป็นภาษาไทย สรุปสั้นๆ พร้อมรายชื่อหน่วยงานหรือหลักสูตรที่น่าสนใจ`,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    return {
      text: response.text || "ไม่พบข้อมูล",
      chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error) {
    console.error("Search error:", error);
    return { text: "เกิดข้อผิดพลาดในการค้นหา", chunks: [] };
  }
};