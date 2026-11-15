/**
 * Export generated social media package as a formatted PDF / printable report
 */
export const exportToPDF = (record) => {
  if (!record || !record.generatedContent) return;

  const topic = record.topic || 'AI Social Media Content Package';
  const content = record.generatedContent;
  const date = record.date || new Date().toLocaleString();

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to export PDF.');
    return;
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${topic} - SocialAI Content Export</title>
        <style>
          body {
            font-family: system-ui, -apple-system, sans-serif;
            margin: 0;
            padding: 32px;
            color: #0f172a;
            background: #ffffff;
            line-height: 1.5;
          }
          .header {
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 20px;
            margin-bottom: 24px;
          }
          .badge {
            display: inline-block;
            background: #eff6ff;
            color: #2563eb;
            font-size: 12px;
            font-weight: 700;
            padding: 4px 12px;
            border-radius: 9999px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          h1 {
            margin: 8px 0 4px 0;
            font-size: 24px;
            font-weight: 800;
            color: #0f172a;
          }
          .meta {
            font-size: 13px;
            color: #64748b;
          }
          .image-section {
            margin: 24px 0;
            text-align: center;
          }
          .image-section img {
            max-width: 100%;
            height: auto;
            max-height: 380px;
            border-radius: 16px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
          }
          .card {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 16px 20px;
            margin-bottom: 16px;
            page-break-inside: avoid;
          }
          .card-title {
            font-size: 14px;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .card-content {
            font-size: 13px;
            color: #334155;
            white-space: pre-wrap;
          }
          .tag {
            display: inline-block;
            background: #e0f2fe;
            color: #0369a1;
            font-size: 11px;
            font-weight: 600;
            padding: 2px 8px;
            border-radius: 6px;
            margin-right: 4px;
            margin-bottom: 4px;
          }
          .footer {
            margin-top: 32px;
            border-top: 1px solid #e2e8f0;
            padding-top: 16px;
            font-size: 11px;
            color: #94a3b8;
            text-align: center;
          }
          @media print {
            body { padding: 16px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 16px; text-align: right;">
          <button onclick="window.print()" style="background: #2563eb; color: #fff; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer;">
            Print / Save as PDF
          </button>
        </div>

        <div class="header">
          <span class="badge">SocialAI Generation Record</span>
          <h1>${topic}</h1>
          <div class="meta">Generated on ${date} • Audience: ${record.audience || 'General'} • Tone: ${record.tone || 'Professional'}</div>
        </div>

        ${(content.mediaUrl || content.imageUrl) ? `
          <div class="image-section">
            <div style="font-size: 12px; font-weight: 700; color: #64748b; margin-bottom: 8px; text-transform: uppercase;">Campaign Media Asset</div>
            ${content.mediaType === 'video' ? `
              <div style="font-size: 13px; font-weight: 600; color: #2563eb;">Uploaded Video: ${content.mediaUrl || content.imageUrl}</div>
            ` : `
              <img src="${content.mediaUrl || content.imageUrl}" alt="${topic}" />
            `}
          </div>
        ` : ''}

        ${content.instagramCaption ? `
          <div class="card">
            <div class="card-title">📸 Instagram Caption</div>
            <div class="card-content">${content.instagramCaption}</div>
          </div>
        ` : ''}

        ${content.facebookPost ? `
          <div class="card">
            <div class="card-title">📘 Facebook Post</div>
            <div class="card-content">${content.facebookPost}</div>
          </div>
        ` : ''}

        ${content.hashtags ? `
          <div class="card">
            <div class="card-title">🏷️ Hashtags</div>
            <div class="card-content">${content.hashtags}</div>
          </div>
        ` : ''}

        ${content.cta ? `
          <div class="card">
            <div class="card-title">💬 Call To Action (CTA)</div>
            <div class="card-content">${content.cta}</div>
          </div>
        ` : ''}

        ${content.seoKeywords ? `
          <div class="card">
            <div class="card-title">🔍 SEO Keywords</div>
            <div class="card-content">${content.seoKeywords}</div>
          </div>
        ` : ''}

        <div class="footer">
          Generated with SocialAI • AI Content Studio
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 600);
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
};
