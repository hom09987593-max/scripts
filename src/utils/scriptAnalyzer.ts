export function analyzeScript(script: any) {
  // حساب إجمالي الكلمات
  const totalWords = script.scenes.reduce((total: number, scene: any) => {
    return total + scene.text.split(/\s+/).filter(word => word.length > 0).length;
  }, 0);

  // إضافة كلمات الـ Hook و Call to Action
  const hookWords = script.hook.split(/\s+/).filter(word => word.length > 0).length;
  const ctaWords = script.callToAction.split(/\s+/).filter(word => word.length > 0).length;
  const allWords = totalWords + hookWords + ctaWords;

  // حساب المدة التقريبية (متوسط 2.5 كلمة في الثانية للنطق الطبيعي)
  const estimatedSeconds = Math.ceil(allWords / 2.5);
  
  // حساب المدة لكل مشهد
  const sceneDurations = script.scenes.map((scene: any) => {
    const words = scene.text.split(/\s+/).filter(word => word.length > 0).length;
    return Math.ceil(words / 2.5);
  });

  // تحليل جودة السكريبت
  const analysis = {
    totalWords: allWords,
    estimatedDuration: estimatedSeconds,
    sceneDurations: sceneDurations,
    readingSpeed: "متوسط",
    qualityScore: calculateQualityScore(script),
    recommendations: generateRecommendations(script, allWords, estimatedSeconds)
  };

  return analysis;
}

function calculateQualityScore(script: any): number {
  let score = 0;
  const maxScore = 100;

  // التحقق من وجود Hook قوي (20 نقطة)
  if (script.hook && script.hook.length > 10) {
    score += 20;
  }

  // التحقق من عدد المشاهد (25 نقطة)
  if (script.scenes && script.scenes.length >= 2 && script.scenes.length <= 5) {
    score += 25;
  }

  // التحقق من وجود Call to Action (20 نقطة)
  if (script.callToAction && script.callToAction.length > 5) {
    score += 20;
  }

  // التحقق من طول السكريبت المناسب (20 نقطة)
  const totalWords = script.scenes.reduce((total: number, scene: any) => {
    return total + scene.text.split(/\s+/).length;
  }, 0);
  if (totalWords >= 50 && totalWords <= 150) {
    score += 20;
  }

  // التحقق من وجود وصف بصري (15 نقطة)
  const hasVisualDescriptions = script.scenes.every((scene: any) => 
    scene.visual && scene.visual.length > 10
  );
  if (hasVisualDescriptions) {
    score += 15;
  }

  return Math.min(score, maxScore);
}

function generateRecommendations(script: any, words: number, duration: number): string[] {
  const recommendations: string[] = [];

  if (words < 50) {
    recommendations.push("📝 السكريبت قصير جداً. أضف المزيد من التفاصيل لجعله أكثر ثراءً.");
  } else if (words > 150) {
    recommendations.push("⏱️ السكريبت طويل جداً. حاول تقصيره ليناسب Reels (أقل من 60 ثانية).");
  }

  if (duration > 60) {
    recommendations.push("🎬 المدة طويلة جداً لـ Reels. حاول تقليلها إلى أقل من 60 ثانية.");
  }

  if (!script.hook.includes('!') && !script.hook.includes('؟')) {
    recommendations.push("💡 أضف علامة تعجب أو استفهام للـ Hook لجعله أكثر جذباً.");
  }

  if (!script.callToAction.includes('تعليق') && !script.callToAction.includes('لايك')) {
    recommendations.push("📣 اجعل Call to Action أكثر تحفيزاً للتفاعل.");
  }

  if (script.scenes.length < 2) {
    recommendations.push("🎥 أضف المزيد من المشاهد لجعل الفيديو أكثر ديناميكية.");
  }

  return recommendations;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} ثانية`;
  } else {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes} دقيقة ${remainingSeconds > 0 ? `و ${remainingSeconds} ثانية` : ''}`;
  }
}