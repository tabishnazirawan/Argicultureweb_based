import React, { useState, useEffect } from "react";
import vector from "../assets/vector.svg";
import home from "../assets/home.png";
import user from "../assets/User.svg";
import alertIcon from "../assets/alertIcon.svg";
import { Link } from "react-router-dom";

// Backend URL Configuration
const BASE_URL = "http://localhost:5000"; // Agar deploy karein to yahan URL change karein

function Notification() {
  // --- TABS STATE (Profit, Fertilizer, Weather) ---
  const [activeTab, setActiveTab] = useState("profit");

  // ==========================================
  // 1. PROFIT CALCULATOR STATE
  // ==========================================
  const [expense, setExpense] = useState("");
  const [yieldAmount, setYieldAmount] = useState("");
  const [price, setPrice] = useState("");
  const [profitResult, setProfitResult] = useState(null);

  // ==========================================
  // 2. FERTILIZER CALCULATOR STATE
  // ==========================================
  const [acres, setAcres] = useState("");
  const [crop, setCrop] = useState("Gandum");
  const [fertResult, setFertResult] = useState(null);

  // ==========================================
  // 3. WEATHER ALERTS SYSTEM STATE (NEW)
  // ==========================================
  const [farmers, setFarmers] = useState([]);
  const [loadingFarmers, setLoadingFarmers] = useState(false);
  const [registerForm, setRegisterForm] = useState({ name: "", email: "", city: "" });
  const [instantForm, setInstantForm] = useState({ email: "", city: "" });
  const [message, setMessage] = useState(null);
  const [sending, setSending] = useState(false);

  // --- EFFECT: Load Farmers only when Weather tab is active ---
  useEffect(() => {
    if (activeTab === "weather") {
      fetchFarmers();
    }
  }, [activeTab]);

  // --- LOGIC: Profit Calculator ---
  const calculateProfit = () => {
    if (!expense || !yieldAmount || !price) return;
    const totalIncome = parseFloat(yieldAmount) * parseFloat(price);
    const netProfit = totalIncome - parseFloat(expense);
    setProfitResult(netProfit);
  };

  // --- LOGIC: Fertilizer Calculator ---
  const calculateFertilizer = () => {
    if (!acres) return;
    const ac = parseFloat(acres);
    let urea = 0;
    let dap = 0;

    if (crop === "Gandum" || crop === "Makai") {
        dap = ac * 1.5;
        urea = ac * 2.5;
    } else if (crop === "Chawal") {
        dap = ac * 1;
        urea = ac * 2;
    } else {
        dap = ac * 1.5;
        urea = ac * 3;
    }
    setFertResult({ urea, dap });
  };

  // --- LOGIC: Weather Alerts System ---
  async function fetchFarmers() {
    try {
      setLoadingFarmers(true);
      const res = await fetch(`${BASE_URL}/api/farmers`);
      const data = await res.json();
      setFarmers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "Failed to load farmers." });
    } finally {
      setLoadingFarmers(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setMessage(null);
    if (!registerForm.name || !registerForm.email || !registerForm.city) {
      setMessage({ type: "error", text: "Please fill all register fields." });
      return;
    }
    try {
      const res = await fetch(`${BASE_URL}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerForm),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: "success", text: "Farmer registered successfully." });
        setRegisterForm({ name: "", email: "", city: "" });
        fetchFarmers();
      } else {
        setMessage({ type: "error", text: data?.message || "Registration failed." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Network error registering farmer." });
    }
  }

  async function handleInstantAlert(e) {
    e.preventDefault();
    setMessage(null);
    if (!instantForm.email || !instantForm.city) {
      setMessage({ type: "error", text: "Please fill all instant alert fields." });
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`${BASE_URL}/api/send-instant-alert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(instantForm),
      });
      const data = await res.json();
      if (res.ok && data.status) {
        setMessage({ type: "success", text: "Alert sent to email successfully." });
      } else {
        setMessage({ type: "error", text: data?.message || "Failed to send alert." });
      }
    } catch (err) {
      setMessage({ type: "error", text: "Network error sending alert." });
    } finally {
      setSending(false);
    }
  }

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
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 tracking-tight">Kissan Tools</h1>
          <p className="text-xs text-gray-400 font-medium">Smart Tools for Smart Farmers</p>
        </header>

        {/* Tab Switcher */}
        <div className="flex justify-center mt-6 px-4">
            <div className="bg-gray-800/50 p-1 rounded-xl flex w-full max-w-lg border border-white/10 overflow-hidden">
                <button 
                    onClick={() => setActiveTab("profit")}
                    className={`flex-1 py-2 rounded-lg text-xs md:text-sm font-bold transition-all ${activeTab === "profit" ? "bg-emerald-500 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                >
                    💰 Munafa
                </button>
                <button 
                    onClick={() => setActiveTab("fertilizer")}
                    className={`flex-1 py-2 rounded-lg text-xs md:text-sm font-bold transition-all ${activeTab === "fertilizer" ? "bg-blue-500 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                >
                    🧪 Khaad
                </button>
                <button 
                    onClick={() => setActiveTab("weather")}
                    className={`flex-1 py-2 rounded-lg text-xs md:text-sm font-bold transition-all ${activeTab === "weather" ? "bg-cyan-600 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
                >
                    ☁️ Alerts
                </button>
            </div>
        </div>

        {/* Main Content Area */}
        <main className="flex justify-center items-center mt-6 px-4">
          <div className="w-full max-w-md bg-gray-800/40 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/10">
            
            {/* ======================= */}
            {/* 1. PROFIT CALCULATOR UI */}
            {/* ======================= */}
            {activeTab === "profit" && (
                <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-left-4">
                    <h2 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
                        <span className="text-xl">📊</span> Munafa Maloom Karein
                    </h2>
                    
                    <div className="space-y-3">
                        <div>
                            <label className="text-xs text-gray-400 ml-1">Kul Kharcha (Rs)</label>
                            <input type="number" placeholder="Example: 50000" value={expense} onChange={(e) => setExpense(e.target.value)} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 ml-1">Kul Paidaawar (Maunds/Tons)</label>
                            <input type="number" placeholder="Example: 40" value={yieldAmount} onChange={(e) => setYieldAmount(e.target.value)} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none" />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 ml-1">Rate (Rs per Maund/Ton)</label>
                            <input type="number" placeholder="Example: 4000" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-emerald-500 outline-none" />
                        </div>
                    </div>

                    <button onClick={calculateProfit} className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-500/20 transition-all active:scale-95 mt-2">
                        Hisaab Lagayen
                    </button>

                    {profitResult !== null && (
                        <div className={`mt-2 p-4 rounded-2xl border flex flex-col items-center justify-center ${profitResult >= 0 ? "bg-emerald-500/10 border-emerald-500/30" : "bg-red-500/10 border-red-500/30"}`}>
                            <p className="text-xs uppercase tracking-widest opacity-70">Aapka Munafa (Profit)</p>
                            <p className={`text-3xl font-extrabold ${profitResult >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                                Rs {profitResult.toLocaleString()}
                            </p>
                            {profitResult >= 0 ? <span className="text-xs text-emerald-200">Mubarak ho! 🎉</span> : <span className="text-xs text-red-200">Nuqsan hua hai 📉</span>}
                        </div>
                    )}
                </div>
            )}

            {/* ========================== */}
            {/* 2. FERTILIZER CALCULATOR UI */}
            {/* ========================== */}
            {activeTab === "fertilizer" && (
                <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-4">
                    <h2 className="text-lg font-bold text-blue-400 flex items-center gap-2">
                        <span className="text-xl">🧪</span> Khaad Ki Miqdaar
                    </h2>

                    <div className="space-y-3">
                        <div>
                            <label className="text-xs text-gray-400 ml-1">Fasal Chunein</label>
                            <select value={crop} onChange={(e) => setCrop(e.target.value)} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none appearance-none">
                                <option value="Gandum">Gandum (Wheat)</option>
                                <option value="Makai">Makai (Corn)</option>
                                <option value="Chawal">Chawal (Rice)</option>
                                <option value="Kapas">Kapas (Cotton)</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 ml-1">Raqba (Acres)</label>
                            <input type="number" placeholder="Example: 5" value={acres} onChange={(e) => setAcres(e.target.value)} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none" />
                        </div>
                    </div>

                    <button onClick={calculateFertilizer} className="bg-blue-500 hover:bg-blue-400 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95 mt-2">
                        Calculate Karein
                    </button>

                    {fertResult && (
                        <div className="mt-2 grid grid-cols-2 gap-3">
                            <div className="bg-blue-500/10 border border-blue-500/30 p-3 rounded-xl text-center">
                                <p className="text-blue-200 text-xs mb-1">DAP Bags</p>
                                <p className="text-2xl font-bold text-white">{fertResult.dap}</p>
                            </div>
                            <div className="bg-cyan-500/10 border border-cyan-500/30 p-3 rounded-xl text-center">
                                <p className="text-cyan-200 text-xs mb-1">Urea Bags</p>
                                <p className="text-2xl font-bold text-white">{fertResult.urea}</p>
                            </div>
                            <p className="col-span-2 text-[10px] text-center text-gray-500 mt-1">
                                *Yeh aik general andaza hai. Mitti test karwana behtar hai.
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* ========================== */}
            {/* 3. WEATHER ALERTS UI (NEW) */}
            {/* ========================== */}
            {activeTab === "weather" && (
                <div className="flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-300">
                    <h2 className="text-lg font-bold text-cyan-400 flex items-center gap-2">
                        <span className="text-xl">☁️</span> Mausam & Alerts
                    </h2>

                    {/* Feedback Message */}
                    {message && (
                        <div className={`p-3 rounded-xl text-xs flex items-center justify-center text-center font-bold ${message.type === "error" ? "bg-red-500/20 text-red-300 border border-red-500/30" : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"}`}>
                            {message.text}
                        </div>
                    )}

                    {/* Register Farmer Section */}
                    <div className="bg-gray-700/30 p-4 rounded-2xl border border-white/5">
                        <h3 className="text-sm font-semibold text-gray-300 mb-3">Register New Farmer</h3>
                        <form onSubmit={handleRegister} className="space-y-3">
                            <input placeholder="Full Name" value={registerForm.name} onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })} className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-cyan-500 outline-none" />
                            <input placeholder="Email" value={registerForm.email} onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })} className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-cyan-500 outline-none" />
                            <input placeholder="City" value={registerForm.city} onChange={(e) => setRegisterForm({ ...registerForm, city: e.target.value })} className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-cyan-500 outline-none" />
                            <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 rounded-lg text-sm shadow-lg transition-all active:scale-95">
                                Register Farmer
                            </button>
                        </form>
                    </div>

                    {/* Send Instant Alert Section */}
                    <div className="bg-gray-700/30 p-4 rounded-2xl border border-white/5">
                        <h3 className="text-sm font-semibold text-gray-300 mb-3">Send Instant Email Alert</h3>
                        <form onSubmit={handleInstantAlert} className="space-y-3">
                            <input placeholder="Recipient Email" value={instantForm.email} onChange={(e) => setInstantForm({ ...instantForm, email: e.target.value })} className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-cyan-500 outline-none" />
                            <input placeholder="City" value={instantForm.city} onChange={(e) => setInstantForm({ ...instantForm, city: e.target.value })} className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-cyan-500 outline-none" />
                            <button type="submit" disabled={sending} className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-2 rounded-lg text-sm shadow-lg transition-all active:scale-95 disabled:opacity-50">
                                {sending ? "Sending..." : "Send Alert Now"}
                            </button>
                        </form>
                    </div>

                    {/* Farmers List Section */}
                    <div>
                         <div className="flex justify-between items-center mb-2">
                             <h3 className="text-sm font-semibold text-gray-400">Registered Users</h3>
                             <button onClick={fetchFarmers} className="text-[10px] bg-gray-700 px-2 py-1 rounded text-white hover:bg-gray-600">Refresh</button>
                         </div>
                         <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                            {loadingFarmers ? (
                                <p className="text-center text-gray-500 text-xs">Loading data...</p>
                            ) : farmers.length === 0 ? (
                                <p className="text-center text-gray-500 text-xs">No farmers found.</p>
                            ) : (
                                farmers.map((f, idx) => (
                                    <div key={idx} className="bg-gray-800/60 p-3 rounded-xl border border-white/5 flex justify-between items-center">
                                        <div>
                                            <p className="text-sm font-bold text-white">{f.name}</p>
                                            <p className="text-[10px] text-gray-400">{f.email} • {f.city}</p>
                                        </div>
                                        <div className="text-[10px] text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">Active</div>
                                    </div>
                                ))
                            )}
                         </div>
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
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all text-[10px] bg-gray-800 text-white px-2 py-1 rounded">Tools</div>
                <img src={alertIcon} className="h-6 w-6 opacity-100 scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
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

export default Notification;