import React, { useState, useEffect } from "react";
import vector from "../assets/vector.svg";
import home from "../assets/home.png";
import user from "../assets/User.svg";
import alertIcon from "../assets/alertIcon.svg";
import { Link } from "react-router-dom";

function Profile() {
  // Simple State for Farmer
  const [profile, setProfile] = useState({
    name: "Kissan Bhai",
    location: "Multan, Pakistan",
    acres: "5",
    phone: "0300-1234567"
  });

  // --- NEW FEATURE: ROZNAAMCHA (Farm Diary) ---
  const [diaryNote, setDiaryNote] = useState("");
  // LocalStorage se data uthayega ya default dikhayega
  const [diaryEntries, setEntries] = useState(() => {
      const saved = localStorage.getItem("agri_diary");
      return saved ? JSON.parse(saved) : [
          { id: 1, date: "02 Oct", text: "Gandum ki bijayi shuru ki" },
          { id: 2, date: "28 Sep", text: "Tractor ki service karwai" }
      ];
  });

  const addEntry = () => {
      if (!diaryNote.trim()) return;
      const newEntry = {
          id: Date.now(),
          date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
          text: diaryNote
      };
      const updated = [newEntry, ...diaryEntries];
      setEntries(updated);
      localStorage.setItem("agri_diary", JSON.stringify(updated));
      setDiaryNote("");
  };

  const deleteEntry = (id) => {
      const updated = diaryEntries.filter(entry => entry.id !== id);
      setEntries(updated);
      localStorage.setItem("agri_diary", JSON.stringify(updated));
  };

  const [isEditing, setIsEditing] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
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
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 tracking-tight">Meri Profile</h1>
        </header>

        {/* Profile Content */}
        <main className="flex justify-center items-center mt-6 px-4">
          <div className="w-full max-w-md flex flex-col gap-6">
            
            {/* Main User Card */}
            <div className="bg-gray-800/40 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-xl flex flex-col items-center text-center relative transition-all hover:bg-gray-800/50">
                
                {/* Edit Button */}
                <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className={`absolute top-4 right-4 p-2 rounded-full transition-all text-xs font-bold flex items-center gap-1 z-20 ${isEditing ? 'bg-emerald-500 text-white shadow-lg' : 'bg-gray-700/50 text-emerald-400 hover:bg-emerald-500/20'}`}
                >
                    {isEditing ? "💾 Save" : "✏️ Edit"}
                </button>

                {/* Avatar */}
                <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full p-1 shadow-lg mb-4">
                    <div className="w-full h-full bg-gray-900 rounded-full flex items-center justify-center overflow-hidden">
                        <img src={user} alt="Profile" className="h-12 w-12 opacity-80" />
                    </div>
                </div>

                {/* Info Fields */}
                <div className="w-full flex flex-col items-center gap-3">
                    {isEditing ? (
                        <div className="w-full space-y-3 animate-in fade-in">
                            <input type="text" name="name" value={profile.name} onChange={handleChange} className="bg-gray-700/50 text-white text-center font-bold text-lg rounded-xl px-4 py-3 w-full outline-none border border-emerald-500 focus:ring-2 focus:ring-emerald-500/30" placeholder="Naam" />
                            <input type="text" name="location" value={profile.location} onChange={handleChange} className="bg-gray-700/50 text-emerald-400 text-center text-sm rounded-xl px-4 py-3 w-full outline-none border border-emerald-500/30 focus:border-emerald-500" placeholder="Shehar/Goth" />
                            <div className="flex items-center gap-2 w-full bg-gray-700/30 p-2 rounded-xl border border-white/5">
                                <span className="text-gray-400 text-xs whitespace-nowrap pl-2">Raqba (Acres):</span>
                                <input type="number" name="acres" value={profile.acres} onChange={handleChange} className="bg-transparent text-white text-center text-sm w-full outline-none font-bold" />
                            </div>
                        </div>
                    ) : (
                        <>
                            <h2 className="text-2xl font-bold text-white">{profile.name}</h2>
                            <p className="text-emerald-400 text-sm font-medium flex items-center gap-1">📍 {profile.location}</p>
                            
                            <div className="mt-2 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 px-5 py-2 rounded-full border border-emerald-500/20 flex items-center gap-2">
                                <span className="text-lg">🌾</span>
                                <p className="text-emerald-300 text-sm font-bold">Meri Zameen: {profile.acres} Acres</p>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* --- NEW SECTION: ROZNAAMCHA (DIARY) --- */}
            <div className="bg-gray-800/40 backdrop-blur-xl p-5 rounded-3xl border border-white/10 shadow-xl overflow-hidden group">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
                        📔 Kheti Diary
                    </h3>
                    <span className="text-[10px] bg-white/5 px-2 py-1 rounded text-gray-500">{diaryEntries.length} Notes</span>
                </div>

                {/* Input Area */}
                <div className="flex gap-2 mb-4">
                    <input 
                        type="text" 
                        placeholder="Aaj kya kaam kiya?" 
                        value={diaryNote}
                        onChange={(e) => setDiaryNote(e.target.value)}
                        className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 placeholder-gray-500 transition-colors"
                        onKeyPress={(e) => e.key === 'Enter' && addEntry()}
                    />
                    <button 
                        onClick={addEntry}
                        className="bg-emerald-500 hover:bg-emerald-400 text-white p-2 rounded-xl transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
                    >
                        📝
                    </button>
                </div>

                {/* Diary List */}
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-700">
                    {diaryEntries.length === 0 ? (
                        <p className="text-center text-xs text-gray-500 py-2">Koi purana record nahi.</p>
                    ) : (
                        diaryEntries.map((entry) => (
                            <div key={entry.id} className="group/item flex items-center justify-between bg-gray-700/20 p-3 rounded-xl border border-white/5 hover:bg-gray-700/40 transition-colors">
                                <div className="flex flex-col">
                                    <span className="text-[10px] text-emerald-400 font-mono mb-0.5">{entry.date}</span>
                                    <p className="text-sm text-gray-200 leading-snug">{entry.text}</p>
                                </div>
                                <button 
                                    onClick={() => deleteEntry(entry.id)}
                                    className="text-gray-500 hover:text-red-400 p-1 opacity-0 group-hover/item:opacity-100 transition-opacity"
                                >
                                    ✕
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-6 pointer-events-none">
          <nav className="bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-full px-8 py-4 shadow-2xl flex items-center gap-10 pointer-events-auto ring-1 ring-black/50">
            <Link to="/" className="group flex flex-col items-center gap-1 relative">
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all text-[10px] bg-gray-800 text-white px-2 py-1 rounded">Home</div>
                <img src={home} className="h-6 w-6 opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 filter group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
            </Link>
            <Link to="/Notification" className="group flex flex-col items-center gap-1 relative">
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all text-[10px] bg-gray-800 text-white px-2 py-1 rounded">Tools</div>
                <img src={alertIcon} className="h-6 w-6 opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300 filter group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
            </Link>
            <Link to="/profile" className="group flex flex-col items-center gap-1 relative">
                <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all text-[10px] bg-gray-800 text-white px-2 py-1 rounded">Profile</div>
                <img src={user} className="h-6 w-6 opacity-100 scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
            </Link>
          </nav>
      </footer>
    </div>
  );
}

export default Profile;