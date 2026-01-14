import { useState } from "react";
import { Video, Sparkles, Settings } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

interface InputFormProps {
  onGenerate: (topic: string, tone: string) => void;
  isLoading: boolean;
  onOpenSettings: () => void;
}

export default function InputForm({ onGenerate, isLoading, onOpenSettings }: InputFormProps) {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("enthusiastic");
  const [showSelect, setShowSelect] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onGenerate(topic.trim(), tone);
    }
  };

  const tones = [
    { value: "enthusiastic", label: "حماسي" },
    { value: "educational", label: "تعليمي" },
    { value: "funny", label: "مرح" },
    { value: "inspirational", label: "ملهم" },
    { value: "professional", label: "احترافي" }
  ];

  const selectedTone = tones.find(t => t.value === tone);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center">
            <Video className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">إنشاء سكريبت جديد</h2>
            <p className="text-gray-600 text-sm mt-1">حوّل أفكارك إلى محتوى فيديو احترافي</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-2">
            موضوع الفيديو
          </Label>
          <Input
            id="topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="مثال: كيف تحسن نومك"
            className="w-full text-lg px-4 py-3 border border-gray-300 rounded-lg focus:border-black focus:ring-black transition-all"
            required
          />
        </div>

        <div>
          <Label className="block text-sm font-medium text-gray-700 mb-2">
            نبرة الصوت
          </Label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSelect(!showSelect)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-left flex items-center justify-between hover:border-gray-400 transition-all"
            >
              <span className="font-medium text-gray-900">
                {selectedTone?.label}
              </span>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {showSelect && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                {tones.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => {
                      setTone(t.value);
                      setShowSelect(false);
                    }}
                    className={`w-full px-4 py-3 text-right hover:bg-gray-50 transition-colors first:rounded-t-lg last:rounded-b-lg ${t.value === tone ? 'bg-gray-100' : ''}`}
                  >
                    <span className="text-gray-900">{t.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <Button
          type="submit"
          disabled={isLoading || !topic.trim()}
          className="w-full py-4 text-lg font-semibold bg-black hover:bg-gray-800 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin ml-2" />
              جاري الإنشاء...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 ml-2" />
              إنشاء السكريبت
            </>
          )}
        </Button>
      </form>

      {/* Statistics */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-gray-900">50+</div>
            <div className="text-sm text-gray-600">سكريبت يومياً</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">98%</div>
            <div className="text-sm text-gray-600">رضا المستخدمين</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900">24/7</div>
            <div className="text-sm text-gray-600">متاح دائماً</div>
          </div>
        </div>
      </div>
    </div>
  );
}