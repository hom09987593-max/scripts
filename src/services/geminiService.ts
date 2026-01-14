import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

interface ScriptData {
  title: string;
  scenes: Array<{ text: string; visual: string }>;
  voiceover: string;
  generatedAt: string;
  usingApi: boolean;
}

// التحقق من أن التطبيق يعمل محلياً
const isRunningLocally = (): boolean => {
  return window.location.hostname === 'localhost' || 
         window.location.hostname === '127.0.0.1' ||
         window.location.hostname === '';
};

// الحصول على مفتاح API من localStorage فقط (آمن)
const getApiKey = (): string => {
  const apiKey = localStorage.getItem("reels_api_key");
  if (!apiKey) {
    throw new Error('لم يتم العثور على مفتاح API. يرجى إضافة المفتاح في الإعدادات.');
  }
  return apiKey;
};

const tonePrompts = {
  enthusiastic: "بأسلوب حماسي ومليء بالطاقة، استخدم كلمات مثل 'رائع!'، 'مذهل!'، 'هيا بنا!'",
  educational: "بأسلوب تعليمي واضح ومباشر، استخدم مصطلحات علمية بسيطة وشرح منظم",
  funny: "بأسلوب مرح ومضحك، استخدم نكات خفيفة وعبارات طريفة",
  inspirational: "بأسلوب ملهم ومحفز، استخدم عبارات إيجابية وقصص نجاح",
  professional: "بأسلوب احترافي ورسمي، استخدم لغة مهنية ومعلومات دقيقة"
};

export async function generateScriptWithGemini(topic: string, tone: string): Promise<ScriptData> {
  // التحقق من أن التطبيق يعمل محلياً
  if (!isRunningLocally()) {
    throw new Error('لا يمكن الاتصال بـ Gemini API إلا عند تشغيل التطبيق محلياً (localhost). يرجى تشغيل التطبيق باستخدام "npm run dev" لاستخدام Gemini API.');
  }

  try {
    console.log('Initializing Gemini AI...');
    
    // الحصول على مفتاح API الآمن من localStorage
    const apiKey = getApiKey();
    
    // التحقق من صحة المفتاح
    if (!apiKey.startsWith('AIza')) {
      throw new Error('مفتاح API غير صالح. يجب أن يبدأ بـ "AIza"');
    }
    
    // تهيئة Google Generative AI
    const genAI = new GoogleGenerativeAI(apiKey);
    const model: GenerativeModel = genAI.getGenerativeModel({ 
      model: "gemini-pro",
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    });

    const tonePrompt = tonePrompts[tone as keyof typeof tonePrompts] || tonePrompts.enthusiastic;
    
    const prompt = `
أنت خبير في إنشاء سكريبتات فيديوهات قصيرة (Reels). قم بإنشاء سكريبت احترافي للموضوع التالي: "${topic}"

النبرة المطلوبة: ${tonePrompt}

الرجاء إنشاء السكريبت بالتنسيق التالي باللغة العربية:

العنوان: [عنوان جذاب ومختصر للفيديو]

المشاهد:
1. [وصف المشهد البصري الأول]
   النص: [النص الذي سيقال في هذا المشهد]

2. [وصف المشهد البصري الثاني]
   النص: [النص الذي سيقال في هذا المشهد]

3. [وصف المشهد البصري الثالث]
   النص: [النص الذي سيقال في هذا المشهد]

4. [وصف المشهد البصري الرابع]
   النص: [النص الذي سيقال في هذا المشهد]

النص الصوتي الكامل: [نص صوتي متكامل يجمع كل المشاهد]

ملاحظات:
- اجعل كل مشهد لا يتجاوز 5-7 ثوان
- استخدم لغة بسيطة وواضحة
- اجعل المحتوى جذاباً ومناسباً لمنصات التواصل الاجتماعي
- تأكد من أن المشاهد البصرية وصفية ويمكن تصويرها بسهولة
`;

    console.log('Generating content with Gemini...');
    
    // استخدام المكتبة الرسمية لتوليد المحتوى
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const generatedText = response.text();
    
    if (!generatedText || generatedText.trim().length === 0) {
      throw new Error('النص المستلم من Gemini API فارغ');
    }
    
    console.log('Generated text length:', generatedText.length);
    console.log('Generated text preview:', generatedText.substring(0, 200) + '...');
    
    // تحليل النص المستخرج
    const parsedScript = parseGeminiResponse(generatedText, topic);
    
    return {
      ...parsedScript,
      generatedAt: new Date().toLocaleString('ar-SA'),
      usingApi: true
    };
    
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    
    // معالجة أخطاء المكتبة الرسمية
    if (error instanceof Error) {
      if (error.message.includes('API_KEY_INVALID') || error.message.includes('403')) {
        throw new Error('مفتاح API غير صالح أو تم حظر الوصول. يرجى التحقق من المفتاح في الإعدادات.');
      } else if (error.message.includes('QUOTA_EXCEEDED') || error.message.includes('429')) {
        throw new Error('تم تجاوز حد الطلبات. يرجى المحاولة مرة أخرى لاحقاً.');
      } else if (error.message.includes('INVALID_ARGUMENT') || error.message.includes('400')) {
        throw new Error('طلب غير صالح. يرجى التحقق من البيانات المرسلة.');
      } else if (error.message.includes('fetch') || error.message.includes('network')) {
        throw new Error('لا يمكن الاتصال بـ Gemini API. يرجى التحقق من اتصال الإنترنت.');
      } else if (error.message.includes('CORS')) {
        throw new Error('مشكلة في CORS. تأكد من تشغيل التطبيق محلياً باستخدام "npm run dev".');
      } else {
        throw error;
      }
    }
    
    throw new Error('حدث خطأ غير متوقع أثناء الاتصال بـ Gemini API');
  }
}

function parseGeminiResponse(text: string, topic: string): Omit<ScriptData, 'generatedAt' | 'usingApi'> {
  try {
    console.log('Parsing response text...');
    
    // استخراج العنوان
    const titleMatch = text.match(/العنوان:\s*(.+?)(?=\n|$)/);
    const title = titleMatch ? titleMatch[1].trim() : `دليلك الكامل لـ ${topic}`;
    
    // استخراج المشاهد
    const scenesSection = text.match(/المشاهد:([\s\S]*?)(?=النص الصوتي الكامل|$)/);
    const scenes: Array<{ text: string; visual: string }> = [];
    
    if (scenesSection) {
      // محاولة استخراج المشاهد بتنسيق مختلف
      const sceneMatches = scenesSection[1].match(/\d+\.\s*([^\n]+)\n\s*النص:\s*([^\n]+)/g);
      
      if (sceneMatches) {
        sceneMatches.forEach((match) => {
          const visualMatch = match.match(/\d+\.\s*([^\n]+)\n\s*النص:\s*([^\n]+)/);
          if (visualMatch) {
            scenes.push({
              visual: visualMatch[1].trim(),
              text: visualMatch[2].trim()
            });
          }
        });
      } else {
        // محاولة تنسيق آخر
        const altSceneMatches = scenesSection[1].match(/\d+\.\s*([^\n]+)\n([^\n]+)/g);
        if (altSceneMatches) {
          altSceneMatches.forEach((match) => {
            const parts = match.split('\n');
            if (parts.length >= 2) {
              scenes.push({
                visual: parts[0].replace(/^\d+\.\s*/, '').trim(),
                text: parts[1].trim()
              });
            }
          });
        }
      }
    }
    
    // إذا لم يتم العثور على مشاهد، أنشئ مشاهد افتراضية
    if (scenes.length === 0) {
      console.log('No scenes found, creating default scenes');
      scenes.push(
        { text: `مقدمة عن ${topic}`, visual: "شاشة افتتاحية جذابة" },
        { text: `أهمية ${topic}`, visual: "رسوم توضيحية" },
        { text: `كيفية البدء في ${topic}`, visual: "خطوات عملية" },
        { text: `نصائح احترافية`, visual: "نصائح على الشاشة" }
      );
    }
    
    // استخراج النص الصوتي
    const voiceoverMatch = text.match(/النص الصوتي الكامل:\s*(.+?)(?=\n\n|$)/s);
    const voiceover = voiceoverMatch ? voiceoverMatch[1].trim() : 
      scenes.map(scene => scene.text).join('... ');
    
    console.log('Parsed script:', { title, scenesCount: scenes.length, voiceoverLength: voiceover.length });
    
    return {
      title,
      scenes,
      voiceover
    };
  } catch (error) {
    console.error('Error parsing Gemini response:', error);
    // إرجاع سكريبت افتراضي في حالة الخطأ
    return {
      title: `دليلك الكامل لـ ${topic}`,
      scenes: [
        { text: `مقدمة عن ${topic}`, visual: "شاشة افتتاحية جذابة" },
        { text: `أهمية ${topic}`, visual: "رسوم توضيحية" },
        { text: `كيفية البدء في ${topic}`, visual: "خطوات عملية" },
        { text: `نصائح احترافية`, visual: "نصائح على الشاشة" }
      ],
      voiceover: `مرحباً بك في دليلنا الشامل لـ ${topic}... سنتعلم معًا أهمية هذا الموضوع... وكيفية البدء خطوة بخطوة... مع نصائح احترافية ستساعدك.`
    };
  }
}