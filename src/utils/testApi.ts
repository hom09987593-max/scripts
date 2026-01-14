import { generateScriptWithGemini } from "../services/geminiService";

export async function testGeminiApi() {
  try {
    console.log('Testing Gemini API...');
    const result = await generateScriptWithGemini("نصائح النوم", "educational");
    console.log('API Test Success:', result);
    return result;
  } catch (error) {
    console.error('API Test Failed:', error);
    throw error;
  }
}