import React, { useState, useEffect, useRef } from "react";
import { marked } from "marked";
import vector from "../assets/vector.svg";
import home from "../assets/home.png";
import user from "../assets/User.svg";
import alertIcon from "../assets/alertIcon.svg";
import { Link } from "react-router-dom";

// --- SMART CHAT COMPONENT (ENHANCED UI) ---
const AgriChat = ({ detectedDisease }) => {
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "🌿 **Assalam-o-Alaikum!** \n\nMain aapka **AI Kissan Dost** hon. Fasal ki tasveer upload karein ya koi bhi sawal puchein.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [statusText, setStatusText] = useState("Connecting...");
  const [isSystemReady, setIsSystemReady] = useState(false);
  
  const [availableModels, setAvailableModels] = useState([]);
  const [currentModel, setCurrentModel] = useState("");

  const chatEndRef = useRef(null);
  
  // ⚠️ YOUR API KEY HERE
  const API_KEY = "AIzaSyB-mjI-tq24bWwzhKG2EMUyQEyPBbgRM_E"; 

  // 1. Initialize & Fetch Models
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`
        );
        const data = await response.json();
        if (!response.ok) throw new Error("API Key Error");

        let models = data.models.filter((m) =>
          m.supportedGenerationMethods?.includes("generateContent")
        );

        models.sort((a, b) => {
          const nameA = a.name.toLowerCase();
          const nameB = b.name.toLowerCase();
          if (nameA.includes("flash") && !nameB.includes("flash")) return -1;
          if (!nameA.includes("flash") && nameB.includes("flash")) return 1;
          return 0;
        });

        if (models.length > 0) {
          setAvailableModels(models);
          setCurrentModel(models[0].name.replace("models/", ""));
          setIsSystemReady(true);
          setStatusText(`Online`);
        } else {
          setStatusText("System Busy");
        }
      } catch (error) {
        console.error(error);
        setStatusText("Offline");
      }
    };
    fetchModels();
  }, []);

  // 2. AUTO-TRIGGER
  useEffect(() => {
    if (detectedDisease && isSystemReady) {
      const prompt = `
        Context: The user uploaded a crop image. 
        Detection Result: ${JSON.stringify(detectedDisease)}.
        
        Task:
        1. Confirm the disease name in Roman Urdu.
        2. Suggest 2 effective medicines (cheap & best).
        3. Tell 1 prevention tip.
        
        Tone: Helpful, like a Pakistani farmer friend. Use emojis.
      `;
      
      setMessages(prev => [...prev, { role: "system", text: "🔍 Disease detected! Finding cure..." }]);
      processGeminiRequest(prompt, currentModel); 
    }
  }, [detectedDisease, isSystemReady]);

  // Scroll Helper
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // 3. Core Gemini Function
  const tryModel = async (prompt, modelName, attempt = 0) => {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || "API Error");
      return data.candidates?.[0]?.content?.parts?.[0]?.text;
    } catch (error) {
      const isQuotaError = error.message.includes("429") || error.message.includes("Quota");
      const currentIndex = availableModels.findIndex((m) => m.name.includes(modelName));
      const nextModelObj = availableModels[currentIndex + 1];

      if (isQuotaError && nextModelObj && attempt < 3) {
        setMessages((prev) => [...prev, { role: "system", text: `⚠️ Server busy. Switching line...` }]);
        setCurrentModel(nextModelObj.name.replace("models/", ""));
        return await tryModel(prompt, nextModelObj.name.replace("models/", ""), attempt + 1);
      }
      throw error;
    }
  };

  const processGeminiRequest = async (promptText, model) => {
    setIsLoading(true);
    try {
      const aiText = await tryModel(promptText, model);
      setMessages((prev) => [...prev, { role: "ai", text: aiText }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "error", text: "Maazrat, system abhi masroof hai. Dobara koshish karein." }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 4. MANUAL CHAT HANDLER
  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !isSystemReady) return;

    const userMessage = input.trim();
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setInput("");
    
    let contextPrompt = `You are AI Agri Assistant. Answer in Roman Urdu/Hindi. User asked: "${userMessage}"`;
    
    if (detectedDisease) {
        contextPrompt = `
          Context: We are discussing a crop disease: ${JSON.stringify(detectedDisease)}. 
          User Question: "${userMessage}".
          Answer in Roman Urdu strictly related to agriculture.
        `;
    }

    processGeminiRequest(contextPrompt, currentModel);
  };

  return (
    // GLASSMORPHISM CONTAINER
    <div className="mt-8 w-full max-w-lg mx-auto bg-gray-900/60 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/10 flex flex-col overflow-hidden ring-1 ring-emerald-500/20">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-900/90 to-gray-900/90 p-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-500/30">
            <span className="text-xl">👨‍🌾</span>
          </div>
          <div>
            <h3 className="font-bold text-gray-100 text-sm tracking-wide">Agri-Expert AI</h3>
            <div className="flex items-center gap-1.5 mt-0.5">
               <span className={`relative flex h-2 w-2`}>
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isSystemReady ? "bg-emerald-400" : "bg-red-400"}`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isSystemReady ? "bg-emerald-500" : "bg-red-500"}`}></span>
                </span>
               <p className="text-[10px] text-emerald-200/70 font-medium tracking-wider uppercase">{statusText}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="h-96 overflow-y-auto p-4 space-y-5 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            {msg.role === "system" ? (
               <div className="w-full flex justify-center">
                 <span className="bg-yellow-500/10 text-yellow-200/80 text-[10px] px-3 py-1 rounded-full border border-yellow-500/20 font-mono">
                    {msg.text}
                 </span>
               </div>
            ) : (
              <div
                className={`max-w-[85%] p-4 rounded-2xl text-sm shadow-md backdrop-blur-sm transition-all ${
                  msg.role === "user"
                    ? "bg-gradient-to-br from-emerald-600 to-green-700 text-white rounded-tr-none border border-emerald-400/20"
                    : msg.role === "error"
                    ? "bg-red-900/40 text-red-200 border border-red-500/30"
                    : "bg-gray-800/80 text-gray-200 rounded-tl-none border border-white/5 shadow-inner"
                }`}
              >
                {msg.role === "ai" ? (
                  <div className="prose prose-invert prose-sm max-w-none prose-p:leading-snug prose-strong:text-emerald-300" dangerouslySetInnerHTML={{ __html: marked(msg.text) }} />
                ) : (
                  msg.text
                )}
              </div>
            )}
          </div>
        ))}
        {isLoading && (
           <div className="flex justify-start">
             <div className="bg-gray-800/50 px-4 py-3 rounded-2xl rounded-tl-none border border-white/5 flex gap-1.5 items-center shadow-inner">
               <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></div>
               <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-100"></div>
               <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-200"></div>
             </div>
           </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="p-3 bg-gray-900/50 border-t border-white/5 flex gap-2 backdrop-blur-md">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isSystemReady ? "Ask about fertilizers, prices..." : "Wait for connection..."}
          disabled={!isSystemReady}
          className="flex-1 bg-gray-800/50 text-white text-sm rounded-full px-5 py-3.5 border border-white/10 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder-gray-500 shadow-inner"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim() || !isSystemReady}
          className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white w-12 h-12 rounded-full flex items-center justify-center transition-all disabled:opacity-50 disabled:grayscale active:scale-95 shadow-lg shadow-emerald-500/20 border border-white/10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 ml-0.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
          </svg>
        </button>
      </form>
    </div>
  );
};

// --- MAIN PAGE COMPONENT (ENHANCED UI) ---
function DiseaseDetection() {
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);

  const handleImageUpload = (event) => {
    const uploadedFile = event.target.files[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      setPreview(URL.createObjectURL(uploadedFile));
      setResult(null); 
    }
  };

  const handleRemoveImage = () => {
    setPreview(null);
    setFile(null);
    setResult(null);
  };

  const handleSubmit = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict_disease", {
          method: "POST",
          body: formData,
      });

      if (!response.ok) throw new Error("Failed");
      const data = await response.json();
      setResult(data);

    } catch (error) {
      console.error(error);
      alert("Error: Backend is offline or unreachable.");
    }
  };

  return (
    // MAIN BACKGROUND WITH GRADIENT MESH
    <div className="relative flex h-auto min-h-screen w-full flex-col bg-gray-900 font-sans text-gray-100 pb-24 overflow-x-hidden selection:bg-emerald-500/30 selection:text-emerald-200">
      
      {/* Background Effects */}
      <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-600/20 rounded-full blur-[100px] opacity-30"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] opacity-20"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 flex flex-col items-center p-6 text-center border-b border-white/5 bg-gray-900/30 backdrop-blur-md sticky top-0">
        <div className="p-3 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-2xl mb-3 border border-white/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <img src={vector} alt="Logo" className="h-8 w-8 object-contain drop-shadow-md" />
        </div>
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 tracking-tight">Agri-AI Vision</h1>
        <p className="text-sm text-gray-400 mt-1 font-medium">Smart Disease Detection System</p>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-grow w-full flex flex-col items-center mt-8 px-4 gap-8 max-w-xl mx-auto">
        
        {/* Upload Card */}
        <div className="w-full bg-gray-800/40 backdrop-blur-md rounded-3xl p-6 shadow-2xl border border-white/5 ring-1 ring-white/5 group transition-all hover:bg-gray-800/50">
          <div className="flex justify-between items-center mb-5">
             <h2 className="text-lg font-bold text-gray-200 flex items-center gap-2">
                <span className="w-1 h-6 bg-emerald-500 rounded-full"></span>
                Upload Crop
             </h2>
             {result && (
                <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20 shadow-[0_0_10px_rgba(52,211,153,0.2)] animate-pulse">
                    Analysis Ready
                </span>
             )}
          </div>

          {/* Image Preview Area */}
          {preview ? (
            <div className="relative mb-6 group/img">
              <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-2xl opacity-0 group-hover/img:opacity-100 transition-opacity duration-700"></div>
              <img src={preview} alt="Preview" className="relative z-10 w-full h-64 object-cover rounded-2xl border-2 border-white/10 shadow-2xl" />
              <button 
                onClick={handleRemoveImage} 
                className="absolute top-3 right-3 z-20 bg-black/50 hover:bg-red-500/90 text-white rounded-full w-9 h-9 flex items-center justify-center backdrop-blur-md transition-all border border-white/10 shadow-lg hover:scale-110"
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="relative w-full h-48 flex flex-col items-center justify-center bg-gray-900/50 rounded-2xl mb-6 border-2 border-dashed border-gray-600 hover:border-emerald-500/50 hover:bg-emerald-900/5 transition-all duration-300 group/upload">
              <div className="bg-gray-800 p-4 rounded-full mb-3 group-hover/upload:scale-110 transition-transform duration-300 shadow-lg">
                 <i className="fa-solid fa-cloud-arrow-up text-2xl text-emerald-500"></i>
              </div>
              <span className="text-sm font-medium text-gray-400 group-hover/upload:text-emerald-200">Tap to upload image</span>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-4">
            <label className="flex-1 cursor-pointer bg-gray-700/50 hover:bg-gray-700 text-gray-200 py-3.5 rounded-xl transition-all text-center text-sm font-semibold border border-white/5 hover:border-white/20 active:scale-95">
              Select Image
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
            <button 
                onClick={handleSubmit} 
                disabled={!file} 
                className={`flex-1 py-3.5 rounded-xl transition-all text-sm font-bold shadow-lg flex justify-center items-center gap-2
                    ${file 
                        ? "bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white shadow-emerald-900/40 hover:shadow-emerald-500/25 active:scale-95" 
                        : "bg-gray-800 text-gray-600 cursor-not-allowed border border-white/5"}`}
            >
                Analyze Disease
            </button>
          </div>
        </div>

        {/* Gemini Chat Component */}
        <AgriChat detectedDisease={result} />
        
      </main>

      {/* Modern Floating Bottom Nav */}
      <footer className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-6 pointer-events-none">
          <nav className="bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-full px-8 py-4 shadow-2xl flex items-center gap-10 pointer-events-auto ring-1 ring-black/50">
            <Link to="/" className="group flex flex-col items-center gap-1 relative">
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all text-[10px] bg-gray-800 text-white px-2 py-1 rounded">Home</div>
                <img src={home} className="h-6 w-6 opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 filter group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
            </Link>
            <Link to="/Notification" className="group flex flex-col items-center gap-1 relative">
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all text-[10px] bg-gray-800 text-white px-2 py-1 rounded">Alerts</div>
                <img src={alertIcon} className="h-6 w-6 opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 filter group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
            </Link>
            <Link to="/profile" className="group flex flex-col items-center gap-1 relative">
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all text-[10px] bg-gray-800 text-white px-2 py-1 rounded">Profile</div>
                <img src={user} className="h-6 w-6 opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 filter group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
            </Link>
          </nav>
      </footer>
    </div>
  );
}

export default DiseaseDetection;