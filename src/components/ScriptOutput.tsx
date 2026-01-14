import { useState } from "react";
import { Copy, Download, FileText, Clock, TrendingUp, CheckCircle, AlertCircle, Eye, X } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { analyzeScript, formatDuration } from "../utils/scriptAnalyzer";

interface ScriptOutputProps {
  script: any;
  topic: string;
}

export default function ScriptOutput({ script, topic }: ScriptOutputProps) {
  const [copied, setCopied] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState("");

  const analysis = analyzeScript(script);

  const handleCopy = async () => {
    const textToCopy = `
${script.title}

${script.hook}

${script.scenes.map((scene: any) => 
`المشهد ${scene.scene}:
${scene.text}
المشهد البصري: ${scene.visual}`
).join('\n\n')}

${script.callToAction}
    `.trim();

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getQualityIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="w-5 h-5" />;
    if (score >= 60) return <AlertCircle className="w-5 h-5" />;
    return <AlertCircle className="w-5 h-5" />;
  };

  const formatScriptText = () => {
    const content = `═══════════════════════════════════════
🎬 ${script.title}
═══════════════════════════════════════

🎯 Hook (الخُطّاف):
${script.hook}

═══════════════════════════════════════
📝 المشاهد:
${script.scenes.map((scene: any) => `
═══ المشهد ${scene.scene} ═══
💬 النص: ${scene.text}
📹 المشهد البصري: ${scene.visual}
`).join('')}

═══════════════════════════════════════
📣 Call to Action:
${script.callToAction}

═══════════════════════════════════════
⏱️ المدة التقريبية: ${script.estimatedDuration}
📅 تاريخ الإنشاء: ${new Date().toLocaleDateString('ar-SA')}
🤖 تم الإنشاء بواسطة Reels Script Generator
═══════════════════════════════════════`;
    
    return content;
  };

  const downloadAsText = () => {
    try {
      setDownloadStatus("جاري التحميل...");
      
      const textContent = formatScriptText();
      
      // إنشاء Blob مع الترميز الصحيح
      const blob = new Blob([textContent], { 
        type: 'text/plain;charset=utf-8' 
      });
      
      // إنشاء URL للملف
      const url = URL.createObjectURL(blob);
      
      // إنشاء رابط التحميل
      const link = document.createElement('a');
      link.href = url;
      
      // تنسيق اسم الملف
      const fileName = `سكريبت_${topic.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_')}_${new Date().getTime()}.txt`;
      link.download = fileName;
      
      // إضافة الرابط للصفحة والضغط عليه
      document.body.appendChild(link);
      link.click();
      
      // تنظيف
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setDownloadStatus("تم التحميل بنجاح!");
      setTimeout(() => setDownloadStatus(""), 3000);
      
    } catch (error) {
      console.error('Download error:', error);
      setDownloadStatus("فشل التحميل");
      setTimeout(() => setDownloadStatus(""), 3000);
    }
  };

  const downloadAsTextFromModal = () => {
    downloadAsText();
    setShowScriptModal(false);
  };

  return (
    <>
      <div className="space-y-6">
        {/* بطاقة الإحصائيات والتحليل */}
        <Card className="border border-gray-200 bg-white">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-gray-900">
                <TrendingUp className="w-5 h-5" />
                تحليل السكريبت
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAnalysis(!showAnalysis)}
                className="text-gray-600 hover:text-gray-900"
              >
                {showAnalysis ? "إخفاء" : "عرض"} التفاصيل
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">{analysis.totalWords}</div>
                <div className="text-sm text-gray-600">كلمة</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  {formatDuration(analysis.estimatedDuration)}
                </div>
                <div className="text-sm text-gray-600">المدة التقريبية</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className={`text-2xl font-bold flex items-center justify-center gap-1 ${getQualityColor(analysis.qualityScore)}`}>
                  {analysis.qualityScore}%
                  {getQualityIcon(analysis.qualityScore)}
                </div>
                <div className="text-sm text-gray-600">جودة السكريبت</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">{script.scenes.length}</div>
                <div className="text-sm text-gray-600">مشهد</div>
              </div>
            </div>

            {showAnalysis && (
              <div className="mt-6 space-y-4">
                {/* مدة كل مشهد */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2 text-gray-900">
                    <Clock className="w-4 h-4" />
                    مدة كل مشهد:
                  </h4>
                  <div className="space-y-2">
                    {script.scenes.map((scene: any, index: number) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                        <span className="text-sm text-gray-700">المشهد {scene.scene}</span>
                        <span className="text-sm font-medium text-gray-900">
                          {formatDuration(analysis.sceneDurations[index])}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* التوصيات */}
                {analysis.recommendations.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-3 text-gray-900">💡 توصيات للتحسين:</h4>
                    <div className="space-y-2">
                      {analysis.recommendations.map((rec: string, index: number) => (
                        <div key={index} className="text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
                          {rec}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* السكريبت الرئيسي */}
        <Card className="border border-gray-200 bg-white">
          <CardHeader className="bg-gray-900 text-white">
            <CardTitle className="text-2xl">{script.title}</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {/* Hook */}
            <div className="bg-gray-100 p-4 rounded-lg border border-gray-300">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center text-white font-bold text-sm">
                  🎯
                </div>
                <span className="font-bold text-gray-900">Hook (الخُطّاف)</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">{script.hook}</p>
            </div>

            {/* المشاهد */}
            <div className="space-y-4">
              {script.scenes.map((scene: any) => (
                <div key={scene.scene} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-800 text-white p-3">
                    <h3 className="font-bold flex items-center gap-2">
                      <span className="w-6 h-6 bg-white text-black rounded-full flex items-center justify-center text-sm font-bold">
                        {scene.scene}
                      </span>
                      المشهد {scene.scene}
                    </h3>
                  </div>
                  <div className="p-4 space-y-3">
                    <div>
                      <span className="font-semibold text-gray-700">💬 النص:</span>
                      <p className="mt-1 text-gray-800 leading-relaxed">{scene.text}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700">📹 المشهد البصري:</span>
                      <p className="mt-1 text-gray-600 italic bg-gray-50 p-3 rounded-lg">
                        {scene.visual}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Call to Action */}
            <div className="bg-gray-100 p-4 rounded-lg border border-gray-300">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center text-white font-bold text-sm">
                  📣
                </div>
                <span className="font-bold text-gray-900">Call to Action</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">{script.callToAction}</p>
            </div>

            {/* رسالة الحالة */}
            {downloadStatus && (
              <div className={`p-3 rounded-lg text-center ${
                downloadStatus.includes("نجاح") 
                  ? "bg-green-50 text-green-700 border border-green-200" 
                  : downloadStatus.includes("فشل")
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}>
                {downloadStatus}
              </div>
            )}

            {/* الأزرار */}
            <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
              <Button
                onClick={handleCopy}
                className="flex items-center gap-2 bg-black hover:bg-gray-800 text-white"
              >
                {copied ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    تم النسخ!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    نسخ السكريبت
                  </>
                )}
              </Button>
              
              <Button
                onClick={() => setShowScriptModal(true)}
                className="flex items-center gap-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-900"
                variant="outline"
              >
                <Eye className="w-4 h-4" />
                عرض السكريبت
              </Button>
              
              <Button
                onClick={downloadAsText}
                disabled={downloadStatus === "جاري التحميل..."}
                className="flex items-center gap-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-900"
                variant="outline"
              >
                {downloadStatus === "جاري التحميل..." ? (
                  <>
                    <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
                    جاري التحميل...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    تحميل نصي
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* نافذة عرض السكريبت المنبثقة */}
      {showScriptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div 
            className="fixed inset-0 bg-black/50" 
            onClick={() => setShowScriptModal(false)}
          />
          <div className="relative z-50 w-full max-w-4xl max-h-[90vh] mx-4 bg-white rounded-lg shadow-xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-900" />
                <h2 className="text-lg font-semibold text-gray-900">عرض السكريبت الكامل</h2>
              </div>
              <button
                onClick={() => setShowScriptModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              <pre className="bg-gray-50 p-6 rounded-lg border border-gray-200 text-sm text-gray-800 font-mono whitespace-pre-wrap leading-relaxed">
                {formatScriptText()}
              </pre>
            </div>
            
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <Button
                onClick={() => setShowScriptModal(false)}
                variant="outline"
                className="border-gray-300 bg-white hover:bg-gray-50 text-gray-900"
              >
                إغلاق
              </Button>
              <Button
                onClick={() => {
                  handleCopy();
                  setTimeout(() => setShowScriptModal(false), 500);
                }}
                className="bg-black hover:bg-gray-800 text-white"
              >
                نسخ النص
              </Button>
              <Button
                onClick={downloadAsTextFromModal}
                className="bg-black hover:bg-gray-800 text-white"
              >
                تحميل الملف
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}