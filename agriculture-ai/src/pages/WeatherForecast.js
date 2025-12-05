import React, { useState, useCallback } from "react";
import vector from "../assets/vector.svg";
import home from "../assets/home.png";
import user from "../assets/User.svg";
import alertIcon from "../assets/alertIcon.svg";
import { Link } from "react-router-dom";
import { debounce } from "lodash";

function WeatherForecast() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alertMsg, setAlertMsg] = useState("");

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  const weatherCodeMap = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Freezing light drizzle",
    57: "Freezing dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Freezing light rain",
    67: "Freezing heavy rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };

  const getWeather = useCallback(
    debounce(async (cityName) => {
      if (!cityName.trim()) {
        setError("Please enter a valid city name");
        return;
      }

      setLoading(true);
      setError(null);
      setWeather(null);
      setAlertMsg("");

      try {
        const response = await fetch(`${API_URL}/weather?city=${encodeURIComponent(cityName)}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) {
          if (response.status === 400) {
            const data = await response.json();
            throw new Error(data.error || "Invalid request. Please check the city name.");
          }
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        console.log("Weather data:", data);

        if (data.error) throw new Error(data.error);

        setWeather(data);
        generateAlert(data);
      } catch (error) {
        console.error("Error fetching weather:", error);
        if (error.name === "TypeError" && error.message.includes("Failed to fetch")) {
          setError("⚠️ Unable to connect to the server. Ensure Flask is running.");
        } else {
          setError(error.message || "Something went wrong. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }, 500),
    [API_URL]
  );

  const generateAlert = (data) => {
    let alertText = "";
    const temp = data.temperature;
    const wind = data.windspeed;

    if (temp >= 40) {
      alertText = "🔥 High temperature! Irrigation required immediately.";
    } else if (temp <= 10) {
      alertText = "❄️ Low temperature! Protect crops from frost.";
    } else if (wind >= 10) {
      alertText = "💨 High wind speeds! Secure light structures and plants.";
    } else {
      alertText = "✅ Weather is stable. Continue regular field activities.";
    }

    setAlertMsg(alertText);
  };

  const handleCityChange = (e) => {
    const value = e.target.value;
    setCity(value);
    if (value.trim()) getWeather(value);
  };

  const handleClear = () => {
    setCity("");
    setWeather(null);
    setError(null);
    setAlertMsg("");
  };

  // UI Helpers based on Alert Content
  const getAlertStyle = (msg) => {
      if (msg.includes("🔥") || msg.includes("💨")) return "bg-red-500/10 border-red-500/30 text-red-200";
      if (msg.includes("❄️")) return "bg-blue-500/10 border-blue-500/30 text-blue-200";
      if (msg.includes("✅")) return "bg-emerald-500/10 border-emerald-500/30 text-emerald-200";
      return "bg-yellow-500/10 border-yellow-500/30 text-yellow-200";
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
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 tracking-tight">Agri-Weather</h1>
          <p className="text-xs text-gray-400 font-medium">Smart Farming Assistant</p>
        </header>

        {/* Weather Card */}
        <main className="flex justify-center items-center mt-8 px-4">
          <div className="w-full max-w-md bg-gray-800/40 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-white/10 ring-1 ring-white/5 flex flex-col gap-6 transition-all hover:bg-gray-800/50">
            
            <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-200 flex items-center gap-2">
                    <span className="w-1 h-5 bg-emerald-500 rounded-full"></span>
                    Forecast
                </h2>
                {weather && <span className="text-[10px] bg-white/5 px-2 py-1 rounded-md text-gray-400 font-mono">{new Date().toLocaleDateString()}</span>}
            </div>

            {/* City Input */}
            <div className="relative group">
              <input
                type="text"
                placeholder="Enter city name..."
                value={city}
                onChange={handleCityChange}
                className="w-full px-5 py-3.5 rounded-2xl bg-gray-900/60 text-white placeholder-gray-500 border border-white/10 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all shadow-inner"
              />
              {city && (
                <button
                  onClick={handleClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400 bg-gray-800/80 hover:bg-gray-700 p-1.5 rounded-full transition-all"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Loading Spinner */}
            {loading && (
              <div className="flex justify-center py-8">
                <div className="relative w-12 h-12">
                    <div className="absolute top-0 left-0 w-full h-full border-4 border-gray-700/50 rounded-full"></div>
                    <div className="absolute top-0 left-0 w-full h-full border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && !loading && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-300 text-sm flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2">
                <span className="text-xl">⚠️</span>
                <p className="mt-0.5">{error}</p>
              </div>
            )}

            {/* Weather Data Display */}
            {weather && !error && !loading && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* Main Stats */}
                <div className="flex flex-col items-center justify-center py-4 bg-gradient-to-b from-gray-800/50 to-gray-900/50 rounded-2xl border border-white/5">
                    <h3 className="text-3xl font-bold text-white mb-1">{weather.temperature}°C</h3>
                    <p className="text-emerald-400 text-sm font-medium tracking-wide">{weatherCodeMap[weather.weathercode] || "Unknown"}</p>
                    <p className="text-gray-500 text-xs mt-1">{weather.city}</p>
                </div>

                {/* Grid Stats */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-800/30 p-3 rounded-2xl border border-white/5 flex flex-col items-center">
                        <span className="text-gray-400 text-xs mb-1">Wind Speed</span>
                        <span className="text-lg font-semibold text-gray-200">{weather.windspeed} <span className="text-xs text-gray-500">m/s</span></span>
                    </div>
                    <div className="bg-gray-800/30 p-3 rounded-2xl border border-white/5 flex flex-col items-center">
                        <span className="text-gray-400 text-xs mb-1">Lat / Long</span>
                        <span className="text-sm font-semibold text-gray-200">{weather.latitude.toFixed(1)} / {weather.longitude.toFixed(1)}</span>
                    </div>
                </div>

                {/* Smart Alert Box */}
                {alertMsg && (
                    <div className={`p-4 rounded-2xl border backdrop-blur-sm shadow-lg flex gap-3 ${getAlertStyle(alertMsg)}`}>
                        <div className="text-xl pt-0.5">
                            {alertMsg.includes("✅") ? "🌾" : "⚠️"}
                        </div>
                        <div>
                            <h4 className="font-bold text-sm uppercase tracking-wide opacity-80 mb-1">Crop Advisory</h4>
                            <p className="text-sm leading-relaxed font-medium">{alertMsg.replace(/^[^\s]+/, "")}</p>
                        </div>
                    </div>
                )}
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

export default WeatherForecast;