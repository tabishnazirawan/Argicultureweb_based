import React, { useState, useEffect } from "react";
import vector from "../assets/vector.svg";
import bug from "../assets/bug.svg";
import weatherIcon from "../assets/weather.svg"; // Renamed to avoid conflict with state
import yieldicon from "../assets/yieldicon.svg";
import tips from "../assets/tips.svg";
import home from "../assets/home.png";
import user from "../assets/User.svg";
import alertIcon from "../assets/alertIcon.svg";
import { Link } from "react-router-dom";

function Deshboard() {
    // --- Weather Widget Logic ---
    const [weather, setWeather] = useState(null);
    const [cityInput, setCityInput] = useState("");
    const [savedCity, setSavedCity] = useState(localStorage.getItem("agri_user_city"));
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(!savedCity);

    // --- Voice Assistant State ---
    const [showVoiceModal, setShowVoiceModal] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [voiceText, setVoiceText] = useState("");
    const [aiResponse, setAiResponse] = useState("");
    const [isThinking, setIsThinking] = useState(false);

    // API Key
    const GEMINI_API_KEY = "AIzaSyB-mjI-tq24bWwzhKG2EMUyQEyPBbgRM_E";

    // Weather Codes Mapping
    const getWeatherIcon = (code) => {
        if (code === 0) return "☀️";
        if (code >= 1 && code <= 3) return "⛅";
        if (code >= 45 && code <= 48) return "🌫️";
        if (code >= 51 && code <= 67) return "🌧️";
        if (code >= 71) return "❄️";
        if (code >= 95) return "⛈️";
        return "🌡️";
    };

    const getWeatherLabel = (code) => {
        if (code === 0) return "Saaf Mausam";
        if (code >= 1 && code <= 3) return "Badal";
        if (code >= 45 && code <= 48) return "Dhund";
        if (code >= 51 && code <= 67) return "Barish";
        if (code >= 71) return "Baraf";
        if (code >= 95) return "Toofan";
        return "Normal";
    };

    // Fetch Weather Function
    const fetchWeather = async (cityName) => {
        setLoading(true);
        try {
            const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1&language=en&format=json`);
            const geoData = await geoRes.json();

            if (!geoData.results) {
                alert("Shehar nahi mila. Spelling check karein.");
                setLoading(false);
                return;
            }

            const { latitude, longitude, name } = geoData.results[0];

            const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
            const weatherData = await weatherRes.json();

            setWeather({
                temp: weatherData.current_weather.temperature,
                code: weatherData.current_weather.weathercode,
                wind: weatherData.current_weather.windspeed,
                name: name
            });
            
        } catch (error) {
            console.error("Weather Error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (savedCity) {
            fetchWeather(savedCity);
        }
    }, [savedCity]);

    const handleSaveLocation = (e) => {
        e.preventDefault();
        if (!cityInput.trim()) return;
        localStorage.setItem("agri_user_city", cityInput);
        setSavedCity(cityInput);
        setIsEditing(false);
        fetchWeather(cityInput);
    };

    // --- Voice Logic (Speech-to-Text & Gemini) ---
    const startListening = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        
        if (!SpeechRecognition) {
            alert("Maazrat, apka browser awaaz wala feature support nahi karta. Google Chrome use karein.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'ur-PK'; // Urdu (Pakistan)
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsListening(true);
            setVoiceText(""); 
            setAiResponse("");
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = (event) => {
            console.error("Speech Error:", event.error);
            setIsListening(false);
            if (event.error === 'not-allowed') {
                alert("Mic ki ijazat nahi mili. Settings mein ja kar Mic allow karein.");
            } else if (event.error === 'no-speech') {
                alert("Koi awaaz sunayi nahi di. Dobara koshish karein.");
            } else {
                alert("Error: " + event.error);
            }
        };

        recognition.onresult = async (event) => {
            const transcript = event.results[0][0].transcript;
            setVoiceText(transcript);
            await fetchGeminiResponse(transcript);
        };

        try {
            recognition.start();
        } catch (error) {
            console.error("Recognition Start Error:", error);
        }
    };

    const fetchGeminiResponse = async (text) => {
        setIsThinking(true);
        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [{ 
                            parts: [{ 
                                text: `You are an expert Pakistani Agriculture Assistant named 'Agri-AI'. 
                                User asked this in Urdu: "${text}". 
                                Please reply in short, simple Roman Urdu (Urdu written in English). 
                                Keep the answer concise (max 2-3 sentences). 
                                Be helpful and friendly like a farmer.` 
                            }] 
                        }]
                    })
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                console.error("API Error Details:", errorData);
                throw new Error(`Server Error: ${response.status}`);
            }

            const data = await response.json();
            const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Maazrat, main samajh nahi paya.";
            
            setAiResponse(reply);
            speakResponse(reply);

        } catch (error) {
            console.error(error);
            setAiResponse("Network ya API Key ka masla hai. Please check connection.");
        } finally {
            setIsThinking(false);
        }
    };

    const speakResponse = (text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            const voices = window.speechSynthesis.getVoices();
            const urduVoice = voices.find(voice => voice.lang.includes('hi') || voice.lang.includes('ur'));
            if (urduVoice) utterance.voice = urduVoice;
            utterance.rate = 0.9;
            utterance.pitch = 1;
            window.speechSynthesis.speak(utterance);
        }
    };

    // --- DESI CALENDAR LOGIC ---
    const getDesiDate = () => {
        const date = new Date();
        const day = date.getDate();
        const month = date.getMonth() + 1;

        let desiMonth = "";
        let desiIcon = "";

        if ((month === 3 && day >= 14) || (month === 4 && day <= 13)) { desiMonth = "Chet (Bahaar)"; desiIcon = "🌸"; }
        else if ((month === 4 && day >= 14) || (month === 5 && day <= 14)) { desiMonth = "Vaisakh (Katai)"; desiIcon = "🌾"; }
        else if ((month === 5 && day >= 15) || (month === 6 && day <= 14)) { desiMonth = "Jeth (Garmi)"; desiIcon = "🔥"; }
        else if ((month === 6 && day >= 15) || (month === 7 && day <= 15)) { desiMonth = "Harh (Sakht Garmi)"; desiIcon = "☀️"; }
        else if ((month === 7 && day >= 16) || (month === 8 && day <= 15)) { desiMonth = "Sawan (Barish)"; desiIcon = "🌧️"; }
        else if ((month === 8 && day >= 16) || (month === 9 && day <= 15)) { desiMonth = "Bhadon (Hummis)"; desiIcon = "🌦️"; }
        else if ((month === 9 && day >= 16) || (month === 10 && day <= 16)) { desiMonth = "Assu (Mautadil)"; desiIcon = "🍃"; }
        else if ((month === 10 && day >= 17) || (month === 11 && day <= 15)) { desiMonth = "Katak (Halki Sardi)"; desiIcon = "🍂"; }
        else if ((month === 11 && day >= 16) || (month === 12 && day <= 15)) { desiMonth = "Maghar (Sardi)"; desiIcon = "🧥"; }
        else if ((month === 12 && day >= 16) || (month === 1 && day <= 13)) { desiMonth = "Poh (Sakht Sardi)"; desiIcon = "❄️"; }
        else if ((month === 1 && day >= 14) || (month === 2 && day <= 12)) { desiMonth = "Magh (Dhund)"; desiIcon = "🌫️"; }
        else if ((month === 2 && day >= 13) || (month === 3 && day <= 13)) { desiMonth = "Phagan (Bahaar)"; desiIcon = "🌻"; }

        const options = { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' };
        return { desiMonth, desiIcon, englishDate: date.toLocaleDateString('en-US', options) };
    };

    const { desiMonth, desiIcon, englishDate } = getDesiDate();

    const marketRates = [
        { crop: "🌾 Gandum", price: "4000/40kg" },
        { crop: "🍚 Basmati", price: "8500/40kg" },
        { crop: "☁️ Kapas", price: "9200/40kg" },
        { crop: "🌽 Makai", price: "2200/40kg" },
    ];

    return (
        <div className="relative flex h-auto min-h-screen w-full flex-col justify-between overflow-x-hidden bg-gray-900 font-sans text-gray-100 pb-24 selection:bg-emerald-500/30 selection:text-emerald-200">
            
            {/* Background Effects */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-600/20 rounded-full blur-[100px] opacity-20"></div>
                <div className="absolute bottom-[20%] right-[-10%] w-80 h-80 bg-blue-600/20 rounded-full blur-[100px] opacity-20"></div>
            </div>

            <div className="flex-grow z-10">
                {/* Header */}
                <header className="flex items-center justify-between p-6 sticky top-0 bg-gray-900/50 backdrop-blur-md z-20 border-b border-white/5">
                    <div className="flex flex-col items-start">
                         <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 tracking-tight">Agri-AI</h1>
                         <p className="text-xs text-gray-400 font-medium">Khushhaal Kissan</p>
                    </div>
                    
                    {/* Helpline Button */}
                    <a href="tel:1234" className="bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 text-emerald-300 p-2 rounded-full flex items-center justify-center transition-all active:scale-95 shadow-[0_0_10px_rgba(16,185,129,0.2)]" title="Helpline">
                        📞 <span className="text-xs font-bold ml-1 hidden sm:inline">Madad</span>
                    </a>
                </header>

                <main className="flex-1 p-6 max-w-lg mx-auto w-full flex flex-col gap-6">
                    
                    {/* --- DESI CALENDAR CARD --- */}
                    <div className="w-full bg-gray-800/40 backdrop-blur-md rounded-2xl p-4 border border-white/5 flex items-center justify-between shadow-lg">
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">Aaj Ki Tareekh</span>
                            <div className="flex items-center gap-2">
                                <span className="text-lg font-bold text-white">{englishDate}</span>
                            </div>
                        </div>
                        <div className="text-right">
                             <span className="text-xs text-emerald-400 font-medium uppercase tracking-wide">Desi Maheena</span>
                             <div className="flex items-center justify-end gap-1.5">
                                <span className="text-xl">{desiIcon}</span>
                                <span className="text-lg font-bold text-emerald-100">{desiMonth}</span>
                             </div>
                        </div>
                    </div>

                    {/* --- WEATHER WIDGET --- */}
                    <div className="w-full bg-gradient-to-r from-blue-900/40 to-cyan-900/40 backdrop-blur-xl rounded-3xl p-5 border border-white/10 shadow-xl relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

                        {isEditing ? (
                            <form onSubmit={handleSaveLocation} className="flex flex-col gap-3 animate-in fade-in">
                                <label className="text-sm font-bold text-blue-200">Apna Shehar (City) Likhein:</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        placeholder="e.g. Lahore, Multan" 
                                        value={cityInput}
                                        onChange={(e) => setCityInput(e.target.value)}
                                        className="flex-1 bg-black/20 border border-blue-400/30 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-blue-400 placeholder-gray-400"
                                    />
                                    <button type="submit" className="bg-blue-500 hover:bg-blue-400 text-white px-4 py-2 rounded-xl font-bold transition-colors">
                                        Save
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="flex justify-between items-center">
                                <div>
                                    {loading ? (
                                        <div className="flex items-center gap-2">
                                            <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                                            <span className="text-sm text-blue-200">Loading...</span>
                                        </div>
                                    ) : weather ? (
                                        <div className="animate-in slide-in-from-left-2">
                                            <h2 className="text-3xl font-extrabold text-white flex items-center gap-2">
                                                {weather.temp}°C 
                                                <span className="text-2xl">{getWeatherIcon(weather.code)}</span>
                                            </h2>
                                            <p className="text-blue-200 text-sm font-medium mt-1">
                                                {weather.name} • {getWeatherLabel(weather.code)}
                                            </p>
                                            <p className="text-blue-300/70 text-xs mt-0.5">Hawa: {weather.wind} km/h</p>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-red-300">Net check karein.</p>
                                    )}
                                </div>
                                
                                <button onClick={() => setIsEditing(true)} className="bg-white/10 hover:bg-white/20 p-2 rounded-full text-blue-200 transition-all">
                                    ✏️
                                </button>
                            </div>
                        )}
                    </div>

                    {/* --- MANDI RATES TICKER --- */}
                    <div className="w-full overflow-hidden bg-gray-800/60 border border-white/5 rounded-2xl py-2 px-4 shadow-inner flex items-center gap-3">
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded shrink-0">📢 Aaj Ke Bhaao:</span>
                        <div className="flex-1 overflow-x-auto no-scrollbar whitespace-nowrap mask-linear-fade">
                            <div className="flex gap-6 animate-scroll text-sm text-gray-300 font-medium">
                                {marketRates.map((rate, i) => (
                                    <span key={i} className="flex items-center gap-1">
                                        {rate.crop}: <span className="text-white font-bold">{rate.price}</span>
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Main Grid (Only 4 Original Buttons) */}
                    <div className="grid grid-cols-2 gap-5">
                        
                        {/* 1. Disease Detection */}
                        <Link to="/DiseaseDetection" className="group relative" style={{ textDecoration: "none" }}>
                            <div className="absolute inset-0 bg-emerald-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="relative flex flex-col items-center justify-center gap-4 rounded-3xl p-6 bg-gray-800/40 backdrop-blur-xl border border-white/10 ring-1 ring-white/5 hover:bg-gray-800/60 transition-all duration-300 group-hover:-translate-y-1 shadow-xl aspect-square">
                                <div className="bg-emerald-500/10 p-3.5 rounded-2xl border border-emerald-500/20 group-hover:scale-110 transition-transform duration-300 group-hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                                     <img src={bug} alt="Detect Disease" className="h-10 w-10 object-contain" />
                                </div>
                                <p className="text-sm font-bold text-gray-200 group-hover:text-emerald-400 transition-colors text-center">Detect Disease</p>
                            </div>
                        </Link>

                        {/* 2. Weather */}
                        <Link to="/WeatherForecast" className="group relative" style={{ textDecoration: "none" }}>
                            <div className="absolute inset-0 bg-blue-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="relative flex flex-col items-center justify-center gap-4 rounded-3xl p-6 bg-gray-800/40 backdrop-blur-xl border border-white/10 ring-1 ring-white/5 hover:bg-gray-800/60 transition-all duration-300 group-hover:-translate-y-1 shadow-xl aspect-square">
                                <div className="bg-blue-500/10 p-3.5 rounded-2xl border border-blue-500/20 group-hover:scale-110 transition-transform duration-300 group-hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                                    <img src={weatherIcon} alt="Weather Forecast" className="h-10 w-10 object-contain" />
                                </div>
                                <p className="text-sm font-bold text-gray-200 group-hover:text-blue-400 transition-colors text-center">Weather</p>
                            </div>
                        </Link>

                        {/* 3. Yield Forecast */}
                        <Link to="/YieldForecast" className="group relative" style={{ textDecoration: "none" }}>
                            <div className="absolute inset-0 bg-yellow-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="relative flex flex-col items-center justify-center gap-4 rounded-3xl p-6 bg-gray-800/40 backdrop-blur-xl border border-white/10 ring-1 ring-white/5 hover:bg-gray-800/60 transition-all duration-300 group-hover:-translate-y-1 shadow-xl aspect-square">
                                <div className="bg-yellow-500/10 p-3.5 rounded-2xl border border-yellow-500/20 group-hover:scale-110 transition-transform duration-300 group-hover:shadow-[0_0_15px_rgba(234,179,8,0.3)]">
                                    <img src={yieldicon} alt="Yield Forecast" className="h-10 w-10 object-contain" />
                                </div>
                                <p className="text-sm font-bold text-gray-200 group-hover:text-yellow-400 transition-colors text-center">Yield Forecast</p>
                            </div>
                        </Link>

                        {/* 4. Farming Tips */}
                        <Link to="/farmingtips" className="group relative" style={{ textDecoration: "none" }}>
                            <div className="absolute inset-0 bg-purple-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <div className="relative flex flex-col items-center justify-center gap-4 rounded-3xl p-6 bg-gray-800/40 backdrop-blur-xl border border-white/10 ring-1 ring-white/5 hover:bg-gray-800/60 transition-all duration-300 group-hover:-translate-y-1 shadow-xl aspect-square">
                                 <div className="bg-purple-500/10 p-3.5 rounded-2xl border border-purple-500/20 group-hover:scale-110 transition-transform duration-300 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]">
                                    <img src={tips} alt="Farming Tips" className="h-10 w-10 object-contain" />
                                </div>
                                <p className="text-sm font-bold text-gray-200 group-hover:text-purple-400 transition-colors text-center">Farming Tips</p>
                            </div>
                        </Link>
                    </div>
                </main>
            </div>

            {/* --- VOICE MODAL (OVERLAY) - Kept but currently inactive due to no button --- */}
            {/* You can re-enable this if you add a button in the header later */}
            {showVoiceModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-gray-800 w-full max-w-sm rounded-3xl p-6 border border-white/10 shadow-2xl relative flex flex-col items-center gap-5">
                        <button onClick={() => setShowVoiceModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
                            ✕
                        </button>
                        <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">
                            Bol Kar Batayen
                        </h3>
                        <button 
                            onClick={startListening} 
                            disabled={isListening}
                            className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(236,72,153,0.3)] transition-all ${isListening ? "bg-red-500 animate-pulse scale-110" : "bg-gradient-to-br from-pink-500 to-purple-600 hover:scale-105 active:scale-95"}`}
                        >
                            {isListening ? "👂" : "🎙️"}
                        </button>
                        <p className="text-sm text-gray-300 text-center h-6">
                            {isListening ? "Sun raha hoon..." : isThinking ? "Soch raha hoon..." : "Mic dabayen aur sawal poochein"}
                        </p>
                        {voiceText && (
                            <div className="w-full bg-gray-900/50 p-3 rounded-xl border border-white/5 text-center">
                                <p className="text-xs text-gray-500 mb-1">Aap ne kaha:</p>
                                <p className="text-sm text-white italic">"{voiceText}"</p>
                            </div>
                        )}
                        {aiResponse && (
                            <div className="w-full bg-emerald-900/20 p-4 rounded-xl border border-emerald-500/30 text-center animate-in slide-in-from-bottom-4">
                                <p className="text-xs text-emerald-400 mb-1 font-bold">🤖 Agri-AI Jawab:</p>
                                <p className="text-sm text-gray-100 leading-relaxed">{aiResponse}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Bottom Nav */}
            <footer className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-6 pointer-events-none">
                <nav className="bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-full px-8 py-4 shadow-2xl flex items-center gap-10 pointer-events-auto ring-1 ring-black/50">
                    <Link to="/" className="group flex flex-col items-center gap-1 relative">
                        <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all text-[10px] bg-gray-800 text-white px-2 py-1 rounded">Home</div>
                        <img src={home} className="h-6 w-6 opacity-100 scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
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

export default Deshboard;