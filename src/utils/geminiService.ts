import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_PROMPT = `أنت خبير محترف في صناعة محتوى فيديوهات Reels وTikTok وInstagram Stories. مهمتك هي إنشاء سكريبتات فيديو قصيرة احترافية تجذب المشاهدين وتحقق تفاعلاً عالياً.

القواعد الأساسية:
1. ابدأ دائماً بـ Hook (خُطّاف) قوي جداً يجذب الانتباه في أول 3 ثواني
2. قسّم السكريبت إلى مشاهد واضحة (Scene 1, Scene 2, ...)
3. لكل مشهد، اكتب:
   - النص الذي سيقوله المتحدث
   - الوصف البصري للمشهد (ما يجب تصويره)
4. أنهِ دائماً بـ Call to Action قوي ومقنع
5. اجعل النص قصيراً ومباشراً (لا تزيد عن 150 كلمة)
6. استخدم لغة بسيطة ومؤثرة تناسب النبرة المطلوبة

صيغة الإخراج المطلوبة:
{
  "title": "عنوان جذاب ومختصر",
  "hook": "جملة افتتاحية قوية جداً",
  "scenes": [
    {
      "scene": 1,
      "text": "النص الذي سيقوله المتحدث",
      "visual": "وصف دقيق للمشهد البصري"
    }
  ],
  "callToAction": "دعوة قوية للتفاعل",
  "estimatedDuration": "المدة التقريبية بالثواني"
}

مثال لنبرة حماسية:
{
  "title": "تغيير حياتك في 30 ثانية!",
  "hook": "توقف! هذه العادة الصغيرة ستغير كل شيء!",
  "scenes": [
    {
      "scene": 1,
      "text": "هل تعلم أن 90% من الناجحين يفعلون هذا كل صباح؟",
      "visual": "شخص يظهر ساعة مع ابتسامة واثقة"
    },
    {
      "scene": 2,
      "text": "شرب كوب ماء دافئ قبل الإفطار يزيد طاقتك 40%!",
      "visual": "كوب ماء مع ليمون يُسكب ببطء"
    }
  ],
  "callToAction": "جرّبها غداً وأخبرني بالنتيجة! 💪",
  "estimatedDuration": "15 ثانية"
}`;

export async function generateScript(topic: string, tone: string, apiKey: string) {
  if (!apiKey) {
    throw new Error("مفتاح API مطلوب");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const toneInstructions = {
    enthusiastic: "استخدم كلمات حماسية ومثيرة مثل: رائع، مذهل، لا تصدق، فوراً!",
    educational: "استخدم لغة تعليمية واضحة مع حقائق وأرقام",
    funny: "استخدم نكات ومواقف مضحكة مع لغة خفيفة",
    inspirational: "استخدم عبارات ملهمة وقصص نجاح قصيرة",
    professional: "استخدم لغة احترافية ومصطلحات متخصصة"
  };

  const prompt = `${SYSTEM_PROMPT}

الموضوع: ${topic}
النبرة: ${tone}
تعليمات النبرة: ${toneInstructions[tone as keyof typeof toneInstructions]}

الآن قم بإنشاء سكريبت احترافي لهذا الموضوع باللغة العربية:`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // محاولة تحليل الرد كـ JSON
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      // إذا فشل تحليل JSON، نستخدم النص كما هو
    }
    
    // رد احتياطي إذا فشل تحليل JSON
    return {
      title: `سكريبت عن ${topic}`,
      hook: "هل تريد معرفة السر؟",
      scenes: [
        {
          scene: 1,
          text: text.substring(0, 100),
          visual: "مشهد جذاب يتعلق بالموضوع"
        }
      ],
      callToAction: "اترك تعليق وأخبرني رأيك!",
      estimatedDuration: "15 ثانية"
    };
  } catch (error) {
    throw new Error("فشل في إنشاء السكريبت. يرجى المحاولة مرة أخرى.");
  }
}