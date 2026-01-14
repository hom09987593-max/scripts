export const isCorsError = (error: any): boolean => {
  return error instanceof Error && (
    error.message.includes('CORS') ||
    error.message.includes('Access-Control-Allow-Origin') ||
    error.message.includes('Failed to fetch')
  );
};

export const getCorsSolution = (): string => {
  return `
حل مشكلة CORS:
1. تشغيل التطبيق محلياً: npm run dev
2. استخدام خادم proxy
3. إضافة extension CORS في المتصفح (للتطوير فقط)
4. استخدام السكريبتات الافتراضية
  `;
};