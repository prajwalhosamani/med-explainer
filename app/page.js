"use client";

import { useState } from "react";
import FileUpload from "./components/FileUpload";

export default function Home() {
  const [result, setResult] = useState(null);

  function parseResult(text) {
    const sections = [
      { key: "what", heading: "What this document is", icon: "📄" },
      { key: "findings", heading: "Key findings", icon: "🔍" },
      { key: "attention", heading: "Values to pay attention to", icon: "⚠️" },
      { key: "next", heading: "What to do next", icon: "✅" },
      { key: "questions", heading: "Questions to ask your doctor", icon: "💬" },
    ];

    const parts = text.split(/\n(?=\d+\.)/);

    return sections.map((section, i) => ({
      ...section,
      content: parts[i] ? parts[i].replace(/^\d+\.\s*[^\n]*\n?/, "").trim() : "",
    }));
  }

  function renderContent(content) {
    return content.split("\n").map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return null;

      const isBullet = trimmed.startsWith("-") || trimmed.startsWith("•") || trimmed.match(/^\*[^*]/);
      const clean = trimmed.replace(/^[-•]\s*/, "").replace(/\*\*(.*?)\*\*/g, "$1");

      if (isBullet) {
        return (
          <div key={i} className="flex gap-2 mt-2">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-300 flex-shrink-0" />
            <span>{clean}</span>
          </div>
        );
      }

      return <p key={i} className="mt-2">{clean}</p>;
    });
  }

  const sections = result ? parseResult(result) : [];

  const sectionColors = [
    "border-blue-100 bg-blue-50",
    "border-gray-100 bg-gray-50",
    "border-amber-100 bg-amber-50",
    "border-green-100 bg-green-50",
    "border-purple-100 bg-purple-50",
  ];

  const iconColors = [
    "bg-blue-100",
    "bg-gray-100",
    "bg-amber-100",
    "bg-green-100",
    "bg-purple-100",
  ];

  return (
    <main className="min-h-screen bg-gray-50 py-16 px-4">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Medical Document Explainer
        </h1>
        <p className="text-sm text-gray-500 mb-10">
          Upload a lab report, prescription, or discharge summary and get a
          plain-English explanation.
        </p>

        <FileUpload onResult={setResult} />

        {result && (
          <div className="mt-10 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-medium text-gray-900">Analysis</h2>
              <button
                onClick={() => setResult(null)}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Clear
              </button>
            </div>

            {sections.map((section, i) => (
              <div
                key={section.key}
                className={`border rounded-xl p-5 ${sectionColors[i]}`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-8 h-8 rounded-lg ${iconColors[i]} flex items-center justify-center text-base`}>
                    {section.icon}
                  </div>
                  <h3 className="text-sm font-medium text-gray-800">
                    {section.heading}
                  </h3>
                </div>
                <div className="text-sm text-gray-700 leading-relaxed">
                  {renderContent(section.content)}
                </div>
              </div>
            ))}

            <p className="text-xs text-gray-400 text-center pt-2 pb-6">
              This is not medical advice. Always consult your doctor for interpretation.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}