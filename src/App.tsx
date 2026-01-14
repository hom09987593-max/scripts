import { useState } from "react";
import { Video, Download, Settings, FileText, BarChart3 } from "lucide-react";
import InputForm from "./components/InputForm";
import ScriptOutput from "./components/ScriptOutput";
import SettingsModal from "./components/SettingsModal";
import { generateScript } from "./utils/geminiService";

interface ScriptData {
  title: string;
  hook: string;
  scenes: Array<{
    scene: number;
    text: string;
    visual: string;
  }>;
  callToAction: string;
  estimatedDuration: string;
}

export default function App() {
  const [script, setScript] = useState<ScriptData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  const handleGenerate = async (topic: string, tone: string) => {
    setIsLoading(true);
    setError("");
    
    try {
      const apiKey = localStorage.getItem("reels_api_key");
      if (!apiKey) {
        setError("يرجى إضافة مفتاح Gemini API من الإعدادات أولاً");
        setShowSettings(true);
        return;
      }
      
      const result = await generateScript(topic, tone, apiKey);
      setScript(result);
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء إنشاء السكريبت");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center">
                <Video className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Reels Script Generator</h1>
                <p className="text-sm text-gray-600 mt-1">إنشاء سكريبتات احترافية بالذكاء الاصطناعي</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-sm text-gray-500">
                مدعوم بـ Gemini AI
              </div>
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Settings className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div>
            <InputForm
              onGenerate={handleGenerate}
              isLoading={isLoading}
              onOpenSettings={() => setShowSettings(true)}
            />
            
            {/* Error Message */}
            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700">{error}</p>
              </div>
            )}
          </div>

          {/* Output */}
          <div>
            {script ? (
              <ScriptOutput script={script} topic={script.title} />
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex items-center justify-center p-8">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FileText className="w-10 h-10 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    ابدأ بإنشاء سكريبتك الأول
                  </h3>
                  <p className="text-gray-600 max-w-md">
                    أدخل موضوع الفيديو واختر النبرة المناسبة، ثم اضغط على "إنشاء السكريبت" للحصول على محتوى احترافي
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              © 2024 Reels Script Generator. جميع الحقوق محفوظة.
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                احترافي وموثوق
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}