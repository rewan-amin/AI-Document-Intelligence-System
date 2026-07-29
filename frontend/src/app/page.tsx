"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import {
  FileText,
  MessageSquare,
  Star,
  CalendarDays,
  Scale,
  Settings,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Info,
} from "lucide-react";

export default function Home() {
  const [apiUrl, setApiUrl] = useState(
    process.env.NEXT_PUBLIC_API_URL || "https://enclose-rocky-populace.ngrok-free.dev"
  );
  const [showSettings, setShowSettings] = useState(false);

  const [files, setFiles] = useState<File[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const [selectedFeature, setSelectedFeature] = useState("💬 Ask Question");
  const [question, setQuestion] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const FEATURES = [
    "💬 Ask Question",
    "📄 Summary",
    "⭐ Key Points",
    "📅 Deadlines",
    "⚖️ Compare Documents",
  ];

  useEffect(() => {
    const handleUnload = () => {
      // Use sendBeacon for reliable delivery during page unload
      navigator.sendBeacon('/api/proxy/reset', apiUrl);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleUnload();
      }
    };

    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [apiUrl]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
    setUploadError("");
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
  });

  const handleUpload = async () => {
    if (files.length === 0) {
      setUploadError("Please choose one or more PDF files.");
      return;
    }
    setIsUploading(true);
    setUploadError("");

    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    try {
      const res = await fetch(`/api/proxy`, {
        method: "POST",
        headers: {
          "x-target-url": `${apiUrl}/upload`,
        },
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to upload files");
      }

      const data = await res.json();
      setUploadedFiles(data.uploaded_files);
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload files");
    } finally {
      setIsUploading(false);
    }
  };

  const handleGenerate = async () => {
    if (selectedFeature === "💬 Ask Question" && !question.trim()) {
      setError("Please enter your question.");
      return;
    }

    setIsGenerating(true);
    setError("");
    setResult(null);

    let endpoint = "";
    let body: any = null;

    if (selectedFeature === "💬 Ask Question") {
      endpoint = "/ask";
      body = JSON.stringify({ question });
    } else if (selectedFeature === "📄 Summary") {
      endpoint = "/summary";
    } else if (selectedFeature === "⭐ Key Points") {
      endpoint = "/key-points";
    } else if (selectedFeature === "📅 Deadlines") {
      endpoint = "/deadlines";
    } else if (selectedFeature === "⚖️ Compare Documents") {
      endpoint = "/compare-docs";
    }

    try {
      const res = await fetch(`/api/proxy`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-target-url": `${apiUrl}${endpoint}`,
        },
        body: body,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to generate AI response.");
      }

      const data = await res.json();
      if (data.raw_output) {
         throw new Error("The parser failed to parse the model output.\n" + data.raw_output);
      }
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to generate AI response.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="min-h-screen p-6 flex flex-col items-center relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-[#0c3b52] via-[#091221] to-[#080814]">
      {/* Settings Panel Toggle */}
      <button
        onClick={() => setShowSettings(!showSettings)}
        className="absolute top-6 right-6 p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors z-50 neon-glow"
      >
        <Settings className="w-6 h-6 text-cyan-400" />
      </button>

      {/* Settings Modal */}
      {showSettings && (
        <div className="absolute top-20 right-6 glass-card p-6 z-50 w-80 animate-in fade-in slide-in-from-top-4">
          <h3 className="text-xl font-bold mb-4 text-white">Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">
                FastAPI URL
              </label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                className="w-full bg-[#16263f] border-2 border-pink-500/50 focus:border-pink-500 rounded-xl px-4 py-2 text-white outline-none transition-colors"
              />
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-[1100px] space-y-10 pt-10 pb-20 relative z-10">
        
        {/* HERO SECTION */}
        <section className="text-center space-y-4 mb-12">
          <div className="flex justify-center mb-6">
            <FileText className="w-20 h-20 text-cyan-400 drop-shadow-[0_0_15px_rgba(34,227,255,0.5)]" />
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight neon-text-gradient pb-2">
            AI Document Intelligence System
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Intelligent PDF Assistant to extract, summarize, compare and analyze documents using Generative AI.
          </p>
        </section>

        {/* INFO CARD */}
        <section className="glass-card p-8 md:p-10 transition-all">
          <div className="flex items-center gap-3 mb-8">
            <span className="text-3xl">🤖</span>
            <h2 className="text-2xl md:text-3xl font-bold text-white">Intelligent PDF Assistant</h2>
          </div>
          <p className="text-gray-300 mb-8 text-lg">Upload one or multiple PDF files then use AI to:</p>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            {[
              { icon: <MessageSquare className="w-10 h-10" />, label: "Ask Questions", color: "text-cyan-400" },
              { icon: <FileText className="w-10 h-10" />, label: "Summarize", color: "text-pink-400" },
              { icon: <Star className="w-10 h-10" />, label: "Key Points", color: "text-yellow-400" },
              { icon: <CalendarDays className="w-10 h-10" />, label: "Deadlines", color: "text-purple-400" },
              { icon: <Scale className="w-10 h-10" />, label: "Compare", color: "text-emerald-400" },
            ].map((feature, i) => (
              <div key={i} className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-white/5 transition-all cursor-default group">
                <div className={`p-4 rounded-xl bg-[#16263f] border border-white/5 group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(34,227,255,0.2)] transition-all ${feature.color}`}>
                  {feature.icon}
                </div>
                <b className="text-gray-200 group-hover:text-white transition-colors">{feature.label}</b>
              </div>
            ))}
          </div>
        </section>

        {/* UPLOAD SECTION */}
        <section className="glass-card p-8 md:p-10">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">📁</span>
            <h2 className="text-2xl font-bold text-white">Upload PDF Files</h2>
          </div>

          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all duration-300 bg-[#15253d]
              ${isDragActive ? "border-cyan-400 bg-cyan-900/20 neon-glow" : "border-cyan-400/50 hover:border-cyan-400 hover:bg-[#1a2f4c]"}`}
          >
            <input {...getInputProps()} />
            <UploadCloud className="w-16 h-16 text-cyan-400 mx-auto mb-4" />
            <p className="text-xl font-medium text-white mb-2">
              Drag & drop your PDF files here
            </p>
            <p className="text-gray-400">or click to browse</p>
            <p className="text-sm text-gray-500 mt-4">Maximum file size: 200MB per file • PDF Only</p>
            
            {files.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/10 text-left">
                <p className="text-sm font-semibold text-cyan-400 mb-3">Selected files:</p>
                <ul className="space-y-2">
                  {files.map((f, i) => (
                    <li key={i} className="text-sm text-gray-300 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-pink-400" /> {f.name} ({(f.size / 1024 / 1024).toFixed(2)} MB)
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {uploadError && (
            <div className="mt-4 p-4 rounded-xl bg-red-900/30 border border-red-500/50 text-red-200 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <p>{uploadError}</p>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="w-full mt-8 py-4 px-6 rounded-2xl text-xl font-bold text-white neon-button-gradient neon-glow-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isUploading ? (
              <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              "🚀 UPLOAD FILES"
            )}
          </button>

          {uploadedFiles.length > 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-bold text-white mb-4">Uploaded Files ✅</h3>
              <div className="space-y-3">
                {uploadedFiles.map((file, i) => (
                  <div key={i} className="bg-[#16263f] p-4 rounded-xl border-l-4 border-cyan-400 flex items-center gap-3 shadow-lg">
                    <FileText className="w-5 h-5 text-cyan-400" />
                    <span className="text-gray-200 font-medium">{file}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* AI FEATURES SECTION */}
        <section className="glass-card p-8 md:p-10">
          <div className="flex items-center gap-3 mb-8">
            <span className="text-3xl">🧠</span>
            <h2 className="text-2xl font-bold text-white">AI Features</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Choose AI Feature</label>
              <div className="relative">
                <select
                  value={selectedFeature}
                  onChange={(e) => setSelectedFeature(e.target.value)}
                  className="w-full appearance-none bg-[#16263f] border-2 border-pink-500 rounded-xl px-4 py-4 text-white text-lg outline-none focus:border-cyan-400 transition-colors shadow-[0_0_15px_rgba(255,45,190,0.15)] focus:shadow-[0_0_15px_rgba(34,227,255,0.3)]"
                >
                  {FEATURES.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-white">
                  <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            {selectedFeature === "💬 Ask Question" && (
              <div className="animate-in fade-in slide-in-from-top-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">Ask anything about the uploaded PDFs</label>
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Example: What is the project overview?"
                  className="w-full bg-[#14253e] text-white border-2 border-cyan-400 rounded-xl p-4 min-h-[150px] outline-none focus:bg-[#1a2f4c] transition-colors shadow-[0_0_15px_rgba(34,227,255,0.1)] focus:shadow-[0_0_20px_rgba(34,227,255,0.2)] resize-y"
                />
              </div>
            )}

            {error && (
              <div className="p-4 rounded-xl bg-red-900/30 border border-red-500/50 text-red-200 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-4 px-6 rounded-2xl text-xl font-bold text-white neon-button-gradient neon-glow-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(255,45,190,0.3)]"
            >
              {isGenerating ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                "✨ GENERATE"
              )}
            </button>
          </div>
        </section>

        {/* RESULTS SECTION */}
        {result && (
          <section className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-500">
            
            {/* Ask Question Results */}
            {selectedFeature === "💬 Ask Question" && (
              <>
                <div className="glass-card p-8">
                  <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                    💬 Answer
                  </h3>
                  <div className="bg-[#18263d] p-6 rounded-2xl border border-green-500/30 shadow-[0_0_20px_rgba(34,197,94,0.1)] text-green-50 text-lg leading-relaxed">
                    {result.answer}
                  </div>
                </div>

                <div className="glass-card p-8">
                  <h3 className="text-2xl font-bold text-white mb-6">📚 Sources</h3>
                  {result.sources && result.sources.length > 0 ? (
                    <div className="grid gap-4 md:grid-cols-2">
                      {result.sources.map((source: any, i: number) => (
                        <div key={i} className="bg-[#18263d] p-5 rounded-2xl border-l-4 border-cyan-400 shadow-lg group hover:bg-[#1a2f4c] transition-colors">
                          <div className="flex items-start gap-3">
                            <FileText className="w-5 h-5 text-cyan-400 mt-1" />
                            <div>
                              <p className="font-bold text-white mb-1 break-all">{source.file_name}</p>
                              <p className="text-cyan-300 text-sm">Page {source.page}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-[#18263d] p-4 rounded-xl text-gray-400 flex items-center gap-2">
                      <Info className="w-5 h-5" /> No sources found.
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Summary Results */}
            {selectedFeature === "📄 Summary" && (
              <div className="glass-card p-8">
                <h3 className="text-2xl font-bold text-white mb-6">📄 Document Summaries</h3>
                <div className="space-y-6">
                  {result.summaries?.map((item: any, i: number) => (
                    <div key={i} className="bg-[#16263f] rounded-2xl border border-white/10 overflow-hidden group hover:border-pink-500/50 transition-colors">
                      <div className="bg-white/5 p-4 border-b border-white/10 flex items-center gap-3">
                        <FileText className="w-5 h-5 text-pink-400" />
                        <h4 className="font-bold text-white text-lg">{item.file_name}</h4>
                      </div>
                      <div className="p-6 text-gray-300 leading-relaxed">
                        {item.summary}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Points Results */}
            {selectedFeature === "⭐ Key Points" && (
              <div className="glass-card p-8">
                <h3 className="text-2xl font-bold text-white mb-6">⭐ Key Points</h3>
                <div className="space-y-8">
                  {result.key_points?.map((doc: any, i: number) => (
                    <div key={i} className="space-y-4">
                      <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-lg text-white font-bold mb-2">
                        <FileText className="w-4 h-4 text-yellow-400" />
                        {doc.file_name}
                      </div>
                      <div className="grid gap-3">
                        {doc.key_points?.map((point: string, j: number) => (
                          <div key={j} className="bg-[#16263f] p-4 rounded-xl border-l-4 border-[#ff3cf8] flex gap-3 shadow-lg hover:translate-x-1 transition-transform">
                            <CheckCircle2 className="w-5 h-5 text-[#ff3cf8] flex-shrink-0 mt-0.5" />
                            <p className="text-gray-200">{point}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Deadlines Results */}
            {selectedFeature === "📅 Deadlines" && (
              <div className="glass-card p-8">
                <h3 className="text-2xl font-bold text-white mb-6">📅 Deadlines</h3>
                <div className="space-y-10">
                  {result.deadlines?.map((doc: any, i: number) => (
                    <div key={i}>
                      <h4 className="text-xl font-bold text-white mb-4 border-b border-white/10 pb-2 inline-flex items-center gap-2">
                        <FileText className="w-5 h-5 text-purple-400" />
                        {doc.file_name}
                      </h4>
                      {(!doc.deadlines || doc.deadlines.length === 0) ? (
                        <div className="bg-[#18263d] p-4 rounded-xl text-gray-400 flex items-center gap-2">
                          <Info className="w-5 h-5" /> No deadlines found.
                        </div>
                      ) : (
                        <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-cyan-400 before:to-purple-500">
                          {doc.deadlines.map((deadline: any, j: number) => (
                            <div key={j} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-[#070B17] bg-cyan-400 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 ml-0 mr-4 md:mx-0">
                                <CalendarDays className="w-4 h-4 text-[#070B17]" />
                              </div>
                              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-[#18263d] p-5 rounded-2xl border border-white/10 shadow-[0_0_15px_rgba(0,231,255,0.1)] hover:shadow-[0_0_20px_rgba(0,231,255,0.2)] transition-shadow">
                                <div className="font-bold text-cyan-400 text-lg mb-2">{deadline.date}</div>
                                <div className="text-gray-300">{deadline.description}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Compare Documents Results */}
            {selectedFeature === "⚖️ Compare Documents" && (
              <div className="space-y-8">
                <div className="glass-card p-8">
                  <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                    <Scale className="w-6 h-6 text-emerald-400" />
                    Compare Documents
                  </h3>
                  
                  <div className="grid md:grid-cols-2 gap-6 mb-10">
                    {result.documents?.map((doc: any, i: number) => (
                      <div key={i} className="bg-[#16263f] p-6 rounded-2xl border border-white/10 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-cyan-400" />
                        <h4 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                          <FileText className="w-5 h-5 text-emerald-400" />
                          {doc.file_name}
                        </h4>
                        <div className="mb-4">
                          <b className="text-cyan-400 text-sm uppercase tracking-wider block mb-1">Purpose</b>
                          <p className="text-gray-300">{doc.purpose}</p>
                        </div>
                        <div>
                          <b className="text-cyan-400 text-sm uppercase tracking-wider block mb-2">Topics</b>
                          <div className="flex flex-wrap gap-2">
                            {doc.topics?.map((topic: string, j: number) => (
                              <span key={j} className="bg-emerald-900/40 border border-emerald-500/50 text-emerald-200 text-xs px-3 py-1.5 rounded-full">
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-8">
                    <div>
                      <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                        Similarities
                      </h4>
                      <div className="grid gap-3">
                        {result.similarities?.map((item: string, i: number) => (
                          <div key={i} className="bg-green-900/20 border border-green-500/30 p-4 rounded-xl text-green-100 shadow-[0_0_15px_rgba(34,197,94,0.05)]">
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-pink-400" />
                        Differences
                      </h4>
                      <div className="grid gap-3">
                        {result.differences?.map((item: string, i: number) => (
                          <div key={i} className="bg-pink-900/20 border border-pink-500/30 p-4 rounded-xl text-pink-100 shadow-[0_0_15px_rgba(255,45,190,0.05)]">
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Info className="w-5 h-5 text-cyan-400" />
                        Important Observations
                      </h4>
                      <div className="grid gap-3">
                        {result.important_observations?.map((item: string, i: number) => (
                          <div key={i} className="bg-cyan-900/20 border border-cyan-500/30 p-4 rounded-xl text-cyan-100 shadow-[0_0_15px_rgba(34,227,255,0.05)]">
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

          </section>
        )}

      </div>
    </main>
  );
}
