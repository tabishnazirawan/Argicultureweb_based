import React from "react";
import vector from "../assets/vector.svg";
import home from "../assets/home.png";
import user from "../assets/User.svg";
import alertIcon from "../assets/alertIcon.svg";
import { Link } from "react-router-dom";

function FarmingTips() {
  const tips = [
    "Har season main faslein badal badal kar lagayen taake zameen ki sehat achi rahay.",
    "Desi khaad (organic fertilizer) ka istemal karein taake lambay arsay tak paidawar achi ho.",
    "Subah sawere faslon ko paani den taake paani zaya na ho.",
    "Jari bootiyan waqt par nikalte rahen taake fasal ko puri khuraak mile.",
    "Fasal lagane se pehle mitti ka test karwayen taake sahi khaad ka pata chal sake.",
    "Drip irrigation (qatra qatra paani) ka nizaam lagayen taake paani ki bachat ho.",
    "Beej ko thandi aur khushk jagah par rakhen taake wo kharab na hon.",
    "Zaroorat se zyada khaad na dalen, is se zameen kharab ho sakti hai.",
    "Mulching (zameen ko dhakna) karein taake nami barqarar rahe aur jari bootiyan na ugen.",
    "Paani ya spray karne se pehle mausam ka haal zaroor dekh len.",
    "Aisi faslein chunein jin par keera kam lagta ho (Pest-resistant).",
    "Fasal ki baqiayaat (residue) ko zameen main mila den, ye qudrati khaad hai.",
    "Jab khet khali ho to 'Cover Crops' lagayen taake mitti na urray.",
    "Khaad hamesha mitti test ki report ke mutabiq dalen, andaze se nahi.",
    "Aik waqt main do mukhtalif faslein lagayen (Intercropping) taake paidaawar barhay.",
    "Apni machine aur tractor ki safai aur maintenance waqt par karein.",
    "Barish ka paani talab ya tanki main jama karein taake baad main kaam aaye.",
    "Kharche aur paidaawar ka hisaab kitab likh kar rakhen.",
    "Mazdooron ko spray aur machine chalane ka sahi tareeqa sikhayen.",
    "Agar mumkin ho to Drones ya Sensors ka istemal karein fasal ki nigrani ke liye."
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
        <header className="flex flex-col items-center p-6 text-center sticky top-0 bg-gray-900/50 backdrop-blur-md z-20 border-b border-white/5">
          <div className="p-2 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-xl mb-2 border border-white/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <img src={vector} alt="Agri-AI Logo" className="h-8 w-8 object-contain" />
          </div>
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 tracking-tight">Kissan Mashware</h1>
          <p className="text-xs text-gray-400 font-medium">Behtareen Kheti Ke Liye Tips</p>
        </header>

        {/* Tips List */}
        <main className="flex justify-center items-center mt-6 px-4">
          <div className="w-full max-w-lg flex flex-col gap-4">
            
            {tips.map((tip, index) => (
               <div key={index} className="group relative bg-gray-800/40 backdrop-blur-xl p-4 rounded-2xl border border-white/5 hover:bg-gray-800/60 transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-emerald-500/10">
                  <div className="flex gap-4 items-start">
                      <div className="bg-emerald-500/10 text-emerald-400 font-bold w-8 h-8 flex items-center justify-center rounded-full border border-emerald-500/20 shrink-0 mt-0.5 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                          {index + 1}
                      </div>
                      <p className="text-gray-200 text-sm leading-relaxed group-hover:text-white transition-colors">
                          {tip}
                      </p>
                  </div>
               </div>
            ))}

            <div className="text-center text-xs text-gray-500 mt-4 italic">
                Mazeed maloomat ke liye apne qareebi zaraati daftar se rabta karein.
            </div>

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

export default FarmingTips;