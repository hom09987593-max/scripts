import { useState, useEffect } from "react";
import { X, Key, Shield, AlertTriangle, Eye, EyeOff, Check } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      const storedKey = localStorage.getItem("reels_api_key");
      if (storedKey) {
        setApiKey(storedKey);
      }
      setIsSaved(false);
      setError("");
    }
  }, [isOpen]);

  const handleSave = () => {
    setError("");
    
    if (!apiKey.trim()) {
      setError("مفتاح API مطلوب");
      return;
    }
    
    if (!apiKey.startsWith("AIza")) {
      setError("مفتاح API غير صالح. يجب أن يبدأ بـ 'AIza'");
      return;
    }
    
    if (apiKey.length < 35) {
      setError("مفتاح API قصير جداً. يرجى التحقق من المفتاح");
      return;
    }
    
    localStorage.setItem("reels_api_key", apiKey.trim());
    setIsSaved(true);
    
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 2000);
  };

  const handleClear = () => {
    localStorage.removeItem("reels_api_key");
    setApiKey("");
    setIsSaved(true);
    setError("");
    
    setTimeout(() => {
      setIsSaved(false);
    }, 2000);
  };

  const maskApiKey = (key: string) => {
    if (!key) return "";
    if (key.length <= 8) return key;
    return key.substring(0, 8) + "*".repeat(key.length - 8);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="fixed inset-0 bg-black/50" 
        onClick={onClose}
      />
      <div className="relative z-50 w-full max-w-md mx-4 bg-white rounded-lg shadow-xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-gray-900" />
            <h2 className="text-lg font-semibold text-gray-900">إعدادات Gemini API</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-600">
            أضف مفتاح Google AI Studio API لاستخدام Gemini AI في إنشاء السكريبتات
          </p>
          
          {/* تحذير الأمان */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-amber-800">تنبيه أمني</p>
                <p className="text-amber-700 mt-1">
                  لا تشارك مفتاح API مع أي شخص واحتفظ به آمناً. يتم تخزينه محلياً فقط.
                </p>
              </div>
            </div>
          </div>

          {/* حقل إدخال المفتاح */}
          <div className="space-y-2">
            <Label htmlFor="api-key" className="text-gray-700">مفتاح Gemini API</Label>
            <div className="relative">
              <Input
                id="api-key"
                type={showApiKey ? "text" : "password"}
                value={showApiKey ? apiKey : maskApiKey(apiKey)}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIza..."
                className="pr-10 border-gray-300 focus:border-black"
                dir="ltr"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute left-0 top-0 h-full px-3 text-gray-400 hover:text-gray-600"
                onClick={() => setShowApiKey(!showApiKey)}
              >
                {showApiKey ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </Button>
            </div>
            {error && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {error}
              </p>
            )}
          </div>

          {/* معلومات المساعدة */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-gray-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-gray-900">كيفية الحصول على مفتاح API:</p>
                <ol className="text-gray-700 mt-1 space-y-1 list-decimal list-inside">
                  <li>اذهب إلى <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline text-blue-600">Google AI Studio</a></li>
                  <li>سجل الدخول بحساب Google</li>
                  <li>انقر على "Create API Key"</li>
                  <li>انسخ المفتاح والصقه هنا</li>
                </ol>
              </div>
            </div>
          </div>

          {/* الأزرار */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleSave}
              disabled={isSaved}
              className="flex-1 bg-black hover:bg-gray-800 text-white"
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4 ml-2" />
                  تم الحفظ
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 ml-2" />
                  حفظ المفتاح
                </>
              )}
            </Button>
            
            {apiKey && (
              <Button
                variant="outline"
                onClick={handleClear}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                مسح
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}