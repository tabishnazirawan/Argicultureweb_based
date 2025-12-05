import React, { useState } from "react";
import vector from "../assets/vector.svg";
import home from "../assets/home.png";
import user from "../assets/User.svg";
import alertIcon from "../assets/alertIcon.svg";
import { Link } from "react-router-dom";

function YieldForecast() {
  const [area, setArea] = useState("");
  const [production, setProduction] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [error, setError] = useState("");

  const handleForecast = async () => {
    if (!area || !production) {
      setError("Both area and production are required!");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict_yield", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          area: area.trim(),
          production: parseFloat(production),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data);
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      setError("Backend not available. Check if server is running.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col justify-between overflow-x-hidden bg-gray-900 font-sans text-gray-100 pb-24 selection:bg-emerald-500/30 selection:text-emerald-200">
      
      {/* Background Effects */}
      <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-600/20 rounded-full blur-[100px] opacity-20"></div>
          <div className="absolute bottom-[20%] right-[-10%] w-80 h-80 bg-blue-600/20 rounded-full blur-[100px] opacity-20"></div>
      </div>

      <div className="flex-grow z-10">
        {/* Header */}
        <header className="flex flex-col items-center p-6 text-center sticky top-0 bg-gray-900/50 backdrop-blur-md z-20 border-b border-white/5">
          <div className="p-2 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-xl mb-2 border border-white/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <img src={vector} alt="Agri-AI Logo" className="h-8 w-8 object-contain" />
          </div>
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 tracking-tight">Agri-Yield</h1>
          <p className="text-xs text-gray-400 font-medium">Smart Farming Assistant</p>
        </header>

        {/* Card */}
        <main className="flex justify-center items-center mt-8 px-4">
          <div className="w-full max-w-md bg-gray-800/40 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/10 ring-1 ring-white/5 flex flex-col gap-6 transition-all hover:bg-gray-800/50">
            
            <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-200 flex items-center gap-2">
                    <span className="w-1 h-5 bg-emerald-500 rounded-full"></span>
                    Yield Calculator
                </h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-400 ml-1 font-medium">Cultivation Area (Ha)</label>
                <input
                    type="text"
                    placeholder="e.g. 50"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-5 py-3.5 rounded-2xl bg-gray-900/60 text-white placeholder-gray-500 border border-white/10 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all shadow-inner"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 ml-1 font-medium">Expected Production (Tons)</label>
                <input
                    type="number"
                    placeholder="e.g. 120"
                    value={production}
                    onChange={(e) => setProduction(e.target.value)}
                    className="w-full px-5 py-3.5 rounded-2xl bg-gray-900/60 text-white placeholder-gray-500 border border-white/10 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all shadow-inner"
                />
              </div>

              <button
                onClick={handleForecast}
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-bold shadow-lg shadow-emerald-900/40 hover:shadow-emerald-500/25 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                    <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        Calculating...
                    </span>
                ) : (
                    "Get Yield Forecast"
                )}
              </button>
            </div>

            {/* Error Message */}
            {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-300 text-sm flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2">
                <span className="text-xl">⚠️</span>
                <p className="mt-0.5">{error}</p>
              </div>
            )}

            {/* Result Display */}
            {result && result.predicted_yield !== undefined && (
              <div className="mt-2 p-5 bg-gradient-to-br from-emerald-900/30 to-gray-900/30 border border-emerald-500/20 rounded-2xl text-center shadow-lg animate-in fade-in zoom-in-95 ring-1 ring-emerald-500/10">
                <p className="text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">Estimated Yield</p>
                <div className="flex items-baseline justify-center gap-1.5">
                    <span className="text-4xl font-extrabold text-white drop-shadow-sm">{result.predicted_yield.toFixed(2)}</span>
                    <span className="text-sm text-gray-400 font-medium">tons/ha</span>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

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

export default YieldForecast;