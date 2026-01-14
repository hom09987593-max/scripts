export function downloadAsPDF(script: any, topic: string) {
  // إنشاء محتوى HTML للـ PDF
  const htmlContent = `
    <!DOCTYPE html>
    <html dir="rtl">
    <head>
      <meta charset="UTF-8">
      <style>
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
          line-height: 1.6; 
          margin: 40px;
          direction: rtl;
          color: #111827;
        }
        .header { 
          text-align: center; 
          border-bottom: 3px solid #111827; 
          padding-bottom: 20px; 
          margin-bottom: 30px;
        }
        .title { 
          font-size: 28px; 
          font-weight: bold; 
          color: #111827;
          margin-bottom: 10px;
        }
        .hook { 
          background: #111827;
          color: white;
          padding: 20px;
          border-radius: 10px;
          font-size: 20px;
          font-weight: bold;
          margin-bottom: 30px;
          text-align: center;
        }
        .scene { 
          margin: 25px 0; 
          padding: 20px;
          background: #f9fafb;
          border-right: 4px solid #111827;
          border-radius: 8px;
        }
        .scene-title { 
          font-weight: bold; 
          color: #111827;
          font-size: 18px;
          margin-bottom: 10px;
        }
        .scene-text { 
          margin-bottom: 10px;
          font-size: 16px;
          line-height: 1.8;
        }
        .scene-visual { 
          background: #e5e7eb;
          padding: 15px;
          border-radius: 6px;
          font-style: italic;
          color: #4b5563;
        }
        .cta { 
          background: #111827;
          color: white;
          padding: 20px;
          border-radius: 10px;
          font-size: 18px;
          font-weight: bold;
          text-align: center;
          margin-top: 30px;
        }
        .footer { 
          text-align: center; 
          margin-top: 40px; 
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          color: #6b7280;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="title">🎬 ${script.title}</div>
        <div style="color: #6b7280;">سكريبت فيديو Reel احترافي</div>
      </div>
      
      <div class="hook">
        🎯 ${script.hook}
      </div>
      
      ${script.scenes.map((scene: any) => `
        <div class="scene">
          <div class="scene-title">المشهد ${scene.scene}</div>
          <div class="scene-text">💬 ${scene.text}</div>
          <div class="scene-visual">📹 ${scene.visual}</div>
        </div>
      `).join('')}
      
      <div class="cta">
        📣 ${script.callToAction}
      </div>
      
      <div class="footer">
        <div>⏱️ المدة التقريبية: ${script.estimatedDuration}</div>
        <div>📅 تم الإنشاء: ${new Date().toLocaleDateString('ar-SA')}</div>
        <div>🤖 تم الإنشاء بواسطة Reels Script Generator</div>
      </div>
    </body>
    </html>
  `;

  // إنشاء نافذة جديدة للطباعة
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // انتظر حتى يتم تحميل المحتوى ثم اطبع
    printWindow.onload = () => {
      printWindow.print();
    };
  }
}

export function downloadAsText(script: any, topic: string) {
  const textContent = `
═══════════════════════════════════════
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
═══════════════════════════════════════
`;

  // إنشاء وتحميل الملف
  const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `سكريبت_${topic.replace(/\s+/g, '_')}_${Date.now()}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}