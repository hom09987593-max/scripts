import { generateScriptWithGemini } from '../services/geminiService';

interface ScriptData {
  title: string;
  scenes: Array<{ text: string; visual: string }>;
  voiceover: string;
  generatedAt?: string;
  usingApi?: boolean;
}

// قوالب السكريبتات الافتراضية المحسّنة
const defaultTemplates = {
  'تقنية': {
    title: 'آخر التطورات التكنولوجية',
    scenes: [
      { text: 'مرحباً بك في عالم التكنولوجيا', visual: 'شاشة افتتاحية مع رسوم متحركة للتكنولوجيا' },
      { text: 'اكتشف أحدث الابتكارات', visual: 'عرض لأجهزة حديثة وتقنيات متطورة' },
      { text: 'كيف تؤثر على حياتنا اليومية', visual: 'مشاهد من الحياة اليومية مع التكنولوجيا' },
      { text: 'نصائح للاستفادة منها', visual: 'نصائح على الشاشة مع أيقونات' }
    ],
    voiceover: 'مرحباً بك في عالم التكنولوجيا... اكتشف أحدث الابتكارات التي تغير حياتنا... وكيف تؤثر على حياتنا اليومية... مع نصائح عملية للاستفادة منها.'
  },
  'صحة': {
    title: 'نصائح صحية للحياة اليومية',
    scenes: [
      { text: 'اهتم بصحتك اليوم', visual: 'شخص يمارس الرياضة في الصباح' },
      { text: 'تغذية سليمة ومتوازنة', visual: 'طبق طعام صحي ومتنوع' },
      { text: 'أهمية النوم الجيد', visual: 'شخص نائم في غرفة هادئة' },
      { text: 'تمارين بسيطة للنشاط', visual: 'تمارين رياضية خفيفة في المنزل' }
    ],
    voiceover: 'اهتم بصحتك اليوم... مع تغذية سليمة ومتوازنة... وأهمية النوم الجيد... وتمارين بسيطة للحفاظ على نشاطك.'
  },
  'تعليم': {
    title: 'طرق مبتكرة للتعلم',
    scenes: [
      { text: 'التعلم مدى الحياة', visual: 'كتب وأدوات تعليمية متنوعة' },
      { text: 'تقنيات التذكر الفعالة', visual: 'تقنيات مرئية للتذكر' },
      { text: 'استخدام التكنولوجيا في التعلم', visual: 'استخدام الأجهزة الذكية للتعلم' },
      { text: 'ممارسة وتطبيق مستمر', visual: 'شخص يطبق ما تعلمه عملياً' }
    ],
    voiceover: 'التعلم مدى الحياة... مع تقنيات التذكر الفعالة... واستخدام التكنولوجيا في التعلم... وممارسة وتطبيق مستمر للمعرفة.'
  },
  'مال': {
    title: 'إدارة المال بذكاء',
    scenes: [
      { text: 'خطط لمستقبلك المالي', visual: 'مخطط مالي وأهداف' },
      { text: 'ادخر وستثمر بحكمة', visual: 'خنزية ادخار ورسوم بيانية' },
      { text: 'تجنب الديون غير الضرورية', visual: 'بطاقات ائتمان مع علامات حظر' },
      { text: 'بناء مصادر دخل إضافية', visual: 'أفكار لمشاريع جانبية' }
    ],
    voiceover: 'خطط لمستقبلك المالي... وادخر وستثمر بحكمة... وتجنب الديون غير الضرورية... وابنِ مصادر دخل إضافية.'
  },
  'علاقات': {
    title: 'بناء علاقات قوية',
    scenes: [
      { text: 'التواصل الفعال', visual: 'شخصان يتحدثان بتركيز' },
      { text: 'الاستماع باهتمام', visual: 'شخص يستمع بانتباه لآخر' },
      { text: 'بناء الثقة المتبادلة', visual: 'مصافحة أو عناق ودي' },
      { text: 'حل الخلافات بحكمة', visual: 'حوار هادئ بين شخصين' }
    ],
    voiceover: 'التواصل الفعال هو مفتاح العلاقات... مع الاستماع باهتمام... وبناء الثقة المتبادلة... وحل الخلافات بحكمة.'
  }
};

// تحديد نوع الموضوع بناءً على الكلمات المفتاحية
function getTopicType(topic: string): keyof typeof defaultTemplates {
  const lowerTopic = topic.toLowerCase();
  
  if (lowerTopic.includes('تقني') || lowerTopic.includes('كمبيوتر') || lowerTopic.includes('برمجة') || lowerTopic.includes('تكنولوج')) {
    return 'تقنية';
  } else if (lowerTopic.includes('صح') || lowerTopic.includes('رياض') || lowerTopic.includes('غذاء') || lowerTopic.includes('نوم')) {
    return 'صحة';
  } else if (lowerTopic.includes('تعلم') || lowerTopic.includes('دراس') || lowerTopic.includes('معلوم') || lowerTopic.includes('مهار')) {
    return 'تعليم';
  } else if (lowerTopic.includes('مال') || lowerTopic.includes('استثمار') || lowerTopic.includes('ادخار') || lowerTopic.includes('دخل')) {
    return 'مال';
  } else if (lowerTopic.includes('علاق') || lowerTopic.includes('صداق') || lowerTopic.includes('تواصل') || lowerTopic.includes('زواج')) {
    return 'علاقات';
  }
  
  // اختيار عشوائي إذا لم يوجد تطابق
  const types = Object.keys(defaultTemplates) as Array<keyof typeof defaultTemplates>;
  return types[Math.floor(Math.random() * types.length)];
}

// تعديل السكريبت حسب النبرة
function adaptScriptToTone(template: typeof defaultTemplates[keyof typeof defaultTemplates], tone: string): ScriptData {
  let adaptedTemplate = { ...template };
  
  switch (tone) {
    case 'enthusiastic':
      adaptedTemplate.title = `🔥 ${adaptedTemplate.title}!`;
      adaptedTemplate.scenes = adaptedTemplate.scenes.map(scene => ({
        ...scene,
        text: `${scene.text} 🎉`,
        visual: `${scene.visual} مع ألوان زاهية`
      }));
      adaptedTemplate.voiceover = `مذهل! ${adaptedTemplate.voiceover} هيا بنا نبدأ! 🚀`;
      break;
      
    case 'educational':
      adaptedTemplate.title = `📚 ${adaptedTemplate.title} - دليل شامل`;
      adaptedTemplate.scenes = adaptedTemplate.scenes.map((scene, index) => ({
        ...scene,
        text: `${index + 1}. ${scene.text}`,
        visual: `${scene.visual} مع رسوم توضيحية`
      }));
      adaptedTemplate.voiceover = `في هذا الدليل التعليمي: ${adaptedTemplate.voiceover} تذكر دائماً المعرفة قوة.`;
      break;
      
    case 'funny':
      adaptedTemplate.title = `😄 ${adaptedTemplate.title} بأسلوب مضحك!`;
      adaptedTemplate.scenes = adaptedTemplate.scenes.map(scene => ({
        ...scene,
        text: `${scene.text} 😂`,
        visual: `${scene.visual} مع رسوم كرتونية مضحكة`
      }));
      adaptedTemplate.voiceover = `استعد للضحك! ${adaptedTemplate.voiceover} لا تنسى الابتسامة! 😄`;
      break;
      
    case 'inspirational':
      adaptedTemplate.title = `✨ ${adaptedTemplate.title} - إلهام وتحفيز`;
      adaptedTemplate.scenes = adaptedTemplate.scenes.map(scene => ({
        ...scene,
        text: `${scene.text} 💪`,
        visual: `${scene.visual} مع مشاهد ملهمة`
      }));
      adaptedTemplate.voiceover = `أنت قادر! ${adaptedTemplate.voiceover} استمر في التقدم نحو أحلامك! 🌟`;
      break;
      
    case 'professional':
      adaptedTemplate.title = `📊 ${adaptedTemplate.title} - نهج احترافي`;
      adaptedTemplate.scenes = adaptedTemplate.scenes.map((scene, index) => ({
        ...scene,
        text: `${index + 1}. ${scene.text}`,
        visual: `${scene.visual} بجودة عالية`
      }));
      adaptedTemplate.voiceover = `في هذا التحليل الاحترافي: ${adaptedTemplate.voiceover} النجاح يبدأ بالتخطيط الجيد.`;
      break;
      
    default:
      return adaptedTemplate;
  }
  
  return adaptedTemplate;
}

export async function generateScript(topic: string, tone: string): Promise<ScriptData> {
  try {
    // محاولة استخدام Gemini API أولاً
    const geminiScript = await generateScriptWithGemini(topic, tone);
    return geminiScript;
  } catch (error) {
    console.log('Using fallback script generator due to:', error);
    
    // استخدام السكريبتات الافتراضية كنسخة احتياطية
    const topicType = getTopicType(topic);
    const template = defaultTemplates[topicType];
    const adaptedScript = adaptScriptToTone(template, tone);
    
    return {
      ...adaptedScript,
      generatedAt: new Date().toLocaleString('ar-SA'),
      usingApi: false
    };
  }
}