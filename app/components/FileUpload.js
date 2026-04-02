"use client";

import { useState, useRef } from "react";

export default function FileUpload({ onResult }) {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const ACCEPTED = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

  function validate(f) {
    if (!ACCEPTED.includes(f.type)) {
      setError("Please upload a PDF, JPG, PNG or WEBP file.");
      return false;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError("File must be under 10MB.");
      return false;
    }
    return true;
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && validate(f)) {
      setFile(f);
      setError(null);
    }
  }

  function handleChange(e) {
    const f = e.target.files[0];
    if (f && validate(f)) {
      setFile(f);
      setError(null);
    }
  }

  async function handleSubmit() {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      let body;

      if (file.type === "application/pdf") {
        // Extract text from PDF then send as text
        const arrayBuffer = await file.arrayBuffer();
        const base64 = btoa(
          new Uint8Array(arrayBuffer).reduce(
            (data, byte) => data + String.fromCharCode(byte),
            ""
          )
        );
        body = JSON.stringify({ base64Pdf: base64 });
      } else {
        // Send image directly as base64 for Claude vision
        const base64 = await toBase64(file);
        body = JSON.stringify({ base64Image: base64, mediaType: file.type });
      }

      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);
      onResult(data.result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function toBase64(f) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(f);
    });
  }

  function reset() {
    setFile(null);
    setError(null);
    inputRef.current.value = "";
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Drop zone */}
      <div
        onClick={() => !file && inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer
          ${dragging ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"}
          ${file ? "cursor-default" : "cursor-pointer"}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,image/jpeg,image/png,image/webp"
          onChange={handleChange}
          className="hidden"
        />

        {!file ? (
          <div>
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-700">Drop your file here or click to browse</p>
            <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG or WEBP — max 10MB</p>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-gray-700 truncate max-w-xs">{file.name}</p>
                <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(0)} KB</p>
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); reset(); }}
              className="text-gray-400 hover:text-gray-600 p-1"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="mt-3 text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-4 py-2">
          {error}
        </p>
      )}

      {/* Submit button */}
      {file && !loading && (
        <button
          onClick={handleSubmit}
          className="mt-4 w-full bg-gray-900 text-white text-sm font-medium py-3 px-6 rounded-xl hover:bg-gray-700 transition-colors"
        >
          Analyze document
        </button>
      )}

      {loading && (
        <div className="mt-4 w-full flex items-center justify-center gap-3 py-3 border border-gray-200 rounded-xl">
          <svg className="animate-spin w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
          </svg>
          <span className="text-sm text-gray-500">Analyzing with Claude...</span>
        </div>
      )}
    </div>
  );
}