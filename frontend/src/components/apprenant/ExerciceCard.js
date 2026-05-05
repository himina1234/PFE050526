import React from "react";
import { Eye, Play, CheckCircle, Award } from "lucide-react";

const ExerciceCard = ({ exercice, idx, isCompleted, reponseCorrigee, onNavigate }) => {
  return (
    <div className={`group bg-white rounded-2xl border p-6 transition-all duration-300 hover:shadow-xl hover:shadow-slate-200/50 ${
      isCompleted ? "border-emerald-100" : "border-slate-100"
    }`}>
      <div className="flex flex-col md:flex-row gap-6 items-start">
        <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg transition-all ${
          isCompleted ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white"
        }`}>
          {idx + 1}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h4 className={`text-lg font-bold tracking-tight ${isCompleted ? "text-slate-800" : "text-slate-700"}`}>
              {exercice.titre}
            </h4>
            <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border ${
              exercice.type === "pratique" ? "border-amber-200 text-amber-600 bg-amber-50" : "border-indigo-100 text-indigo-500 bg-indigo-50"
            }`}>
              {exercice.type}
            </span>
            {isCompleted && (
              <span className="text-[10px] font-bold uppercase bg-emerald-500 text-white px-2 py-0.5 rounded shadow-sm flex items-center gap-1">
                <CheckCircle size={10} /> Validé
              </span>
            )}
          </div>
          <p className="text-slate-500 text-sm leading-relaxed mb-4 line-clamp-2 italic">
            {exercice.enonce}
          </p>
          {reponseCorrigee?.note !== undefined && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-violet-50 text-violet-700 rounded-xl text-[11px] font-black border border-violet-100">
              <Award size={12} /> Note obtenue: {reponseCorrigee.note}/20
            </div>
          )}
        </div>
        <button 
          onClick={() => onNavigate(exercice)} 
          className={`w-full md:w-auto px-6 py-3 rounded-xl text-sm font-black transition-all flex items-center justify-center gap-2 ${
            isCompleted 
            ? "bg-slate-100 text-slate-600 hover:bg-slate-200" 
            : "bg-slate-900 text-white hover:bg-indigo-600 hover:shadow-lg shadow-indigo-200"
          }`}
        >
          {isCompleted ? <><Eye size={16} /> Revoir</> : <><Play size={16} /> Lancer</>}
        </button>
      </div>
    </div>
  );
};

export default ExerciceCard;