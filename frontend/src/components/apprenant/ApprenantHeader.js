import React from "react";
import { ArrowLeft, Layers } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ApprenantHeader = ({ formation, currentProgress }) => {
  const navigate = useNavigate();

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 sticky top-0 z-30 shadow-sm">
      <div className="max-w-[1600px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate("/apprenant/mes-formations")} 
            className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
          >
            <ArrowLeft size={22} />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded uppercase tracking-wider">Formation</span>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">{formation?.titre}</h1>
            </div>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
              <Layers size={12} /> {formation?.domaine}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="hidden md:block text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Votre Progression</p>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-700">{currentProgress}%</span>
              <div className="w-48 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-1000 ease-out" 
                  style={{ width: `${currentProgress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default ApprenantHeader;