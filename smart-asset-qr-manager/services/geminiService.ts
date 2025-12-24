import { GoogleGenAI, Type } from "@google/genai";
import { AssetStatus, DEFAULT_CATEGORIES } from "../types";

const processImage = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeAssetImage = async (imageFile: File): Promise<Partial<any>> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API Key not found");
    }
    const ai = new GoogleGenAI({ apiKey });
    
    const base64Image = await processImage(imageFile);

    const prompt = `
      วิเคราะห์รูปภาพครุภัณฑ์สำนักงานนี้
      ดึงข้อมูลทางเทคนิคเพื่อนำเข้าสู่ระบบจัดการครุภัณฑ์
      ประมาณการชื่อ, รุ่น, หมายเลขซีเรียล (ถ้ามองเห็น), หมวดหมู่ (เช่น อุปกรณ์อิเล็กทรอนิกส์, เฟอร์นิเจอร์ หรืออื่นๆ ที่เหมาะสม), และคำอธิบายสั้นๆ ภาษาไทย
      ประเมินราคาตลาดเป็นสกุลเงินบาท (THB)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: imageFile.type,
              data: base64Image
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "ชื่อทั่วไปของสินค้า" },
            model: { type: Type.STRING, description: "เลขรุ่น หรือ ชื่อรุ่น" },
            serialNumber: { type: Type.STRING, description: "หมายเลขซีเรียล ถ้าเห็น" },
            category: { 
                type: Type.STRING, 
                description: "หมวดหมู่ของสินค้า สามารถระบุได้เองตามความเหมาะสม"
            },
            description: { type: Type.STRING, description: "คำอธิบายสั้นๆ ภาษาไทย" },
            estimatedPrice: { type: Type.NUMBER, description: "ราคาประเมิน (บาท)" }
          }
        }
      }
    });

    if (response.text) {
        return JSON.parse(response.text);
    }
    return {};

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw error;
  }
};