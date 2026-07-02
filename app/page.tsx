"use client";

import { useState } from "react";
import { GoogleGenAI } from "@google/genai";

export default function GrcCopilot() {
  const [policyText, setPolicyText] = useState("");
  const [framework, setFramework] = useState("POPIA");
  const [auditResult, setAuditResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAudit = async () => {
    if (!policyText.trim()) {
      alert("Please paste some policy text or logs to audit first.");
      return;
    }

    setLoading(true);
    setAuditResult("");

    try {
      // Initialize the Gemini client using the local environment variable
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
        You are an expert IT Audit and Governance, Risk, and Compliance (GRC) specialist. 
        Analyze the following text or operational logs against the ${framework} framework standards.
        Provide a clear, practical breakdown of:
        1. Compliance Status (Pass/Gap Detected)
        2. Identified Risks or Exposure Areas
        3. Simple, actionable remediation steps.
        
        Keep the language warm, clear, professional, and accessible. Avoid unnecessary academic jargon.
        
        Text to audit:
        "${policyText}"
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      setAuditResult(response.text || "No audit output generated.");
    } catch (error) {
      console.error("Audit Error:", error);
      setAuditResult("An error occurred while connecting to the audit engine. Please check your API key setup.");
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = () => {
    const reportElement = document.getElementById('compliance-report-panel');
    
    if (!reportElement) {
      alert('No audit report found to export yet!');
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    document.body.appendChild(script);

    script.onload = () => {
      const options = {
        margin:       12,
        filename:     `GRC_Audit_Report_${framework.replace(/[^a-z0-9]/gi, '_')}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      // @ts-ignore
      window.html2pdf().from(reportElement).set(options).save();
    };
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 py-6 px-8 shadow-sm">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">GRC Compliance Copilot</h1>
            <p className="text-sm text-slate-500 mt-1">Operational Audit & Compliance Management System</p>
          </div>
          <div className="bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-blue-200">
            Secure Local Dev Environment
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Control Column */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Audit Settings</h3>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Target Framework</label>
              <select 
                value={framework} 
                onChange={(e) => setFramework(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-sm focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 outline-none transition-all"
              >
                <option value="POPIA (South Africa)">POPIA (South Africa)</option>
                <option value="GDPR (Europe)">GDPR (Europe)</option>
                <option value="SOC 2 Type II">SOC 2 Type II</option>
                <option value="ISO/IEC 27001">ISO/IEC 27001</option>
              </select>
            </div>

            <button
              onClick={handleAudit}
              disabled={loading}
              className={`w-full py-3 px-4 rounded-lg font-medium text-sm text-white transition-all shadow-sm ${
                loading 
                  ? "bg-slate-400 cursor-not-allowed" 
                  : "bg-blue-600 hover:bg-blue-700 active:transform active:scale-[0.98]"
              }`}
            >
              {loading ? "Running Analysis..." : "Run Compliance Audit"}
            </button>
          </div>
        </div>

        {/* Right Data Column */}
        <div className="md:col-span-2 space-y-6">
          {/* Input Panel */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <label className="block text-sm font-bold uppercase tracking-wider text-slate-400">Policy Text or Operational Logs</label>
            <textarea
              value={policyText}
              onChange={(e) => setPolicyText(e.target.value)}
              placeholder="Paste corporate policies, data storage procedures, or server access logs here to run an automated check against compliance benchmarks..."
              className="w-full h-48 rounded-lg border border-slate-300 p-4 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all resize-none"
            />
          </div>

          {/* Results Panel */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm min-h-64 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Audit Report Output</h3>
              {auditResult && (
                <button
                  onClick={exportToPDF}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-md shadow-sm transition-colors flex items-center gap-1.5"
                >
                  💾 Export PDF
                </button>
              )}
            </div>
            
            {auditResult ? (
              <div id="compliance-report-panel" className="prose prose-slate max-w-none text-sm leading-relaxed whitespace-pre-wrap bg-slate-50 p-6 rounded-lg border border-slate-100">
                <div className="mb-4 pb-2 border-b border-slate-200 text-xs text-slate-400 flex justify-between">
                  <span>Framework: {framework}</span>
                  <span>Generated via GRC Copilot</span>
                </div>
                {auditResult}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-slate-400 text-center px-4">
                <p className="text-sm">No analysis has been executed yet.</p>
                <p className="text-xs text-slate-400 mt-1">Configure your audit targets and click the blue button above to evaluate your data governance standards.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}