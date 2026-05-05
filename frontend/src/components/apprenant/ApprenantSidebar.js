import React from "react";
import { CheckCircle, ChevronRight, BookOpen, Clock, Star } from "lucide-react";

const ApprenantSidebar = ({ activites, activitesCompleted, selectedActivite, soumissionsActivites, onSelectActivite }) => {
  const isActiviteCompleted = (activiteId) => activitesCompleted[activiteId] === true;

  return (
    <aside className="w-[340px] bg-white border-r border-slate-200 overflow-y-auto hidden lg:block">
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <h2 className="font-bold text-slate-800 flex items-center gap-2 mb-1 uppercase text-xs tracking-widest">
          Plan du cours
        </h2>
        <p className="text-[11px] text-slate-400 font-medium">
          {activites.filter(a => activitesCompleted[a._id]).length} sur {activites.length} chapitres validés
        </p>
      </div>
      <div className="p-2 space-y-1">
        {activites.map((activite, idx) => {
          const completed = isActiviteCompleted(activite._id);
          const active = selectedActivite?._id === activite._id;
          const soumission = soumissionsActivites[activite._id];
          const estCorrige = soumission?.statut === "corrige";
          
          return (
            <button 
              key={activite._id} 
              onClick={() => onSelectActivite(activite)} 
              className={`w-full group text-left p-4 rounded-xl transition-all relative overflow-hidden ${
                active ? "bg-indigo-50/80 shadow-sm" : "hover:bg-slate-50"
              }`}
            >
              {active && <div className="absolute left-0 top-0 w-1 h-full bg-indigo-600" />}
              <div className="flex items-start gap-4">
                <div className="shrink-0 mt-0.5">
                  {completed ? (
                    <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shadow-sm">
                      <CheckCircle size={14} />
                    </div>
                  ) : (
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-colors ${
                      active ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 text-slate-400 group-hover:border-slate-300"
                    }`}>
                      {idx + 1}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold truncate leading-tight mb-1.5 ${active ? "text-indigo-900" : "text-slate-700"}`}>
                    {activite.titre}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {activite.exercices?.length > 0 && (
                      <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-tighter">
                        <BookOpen size={10} /> {activite.exercices.length} exercices
                      </span>
                    )}
                    {activite.duree && (
                      <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase tracking-tighter">
                        <Clock size={10} /> {activite.duree}
                      </span>
                    )}
                  </div>
                  {estCorrige && (
                     <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 bg-violet-100 text-violet-700 rounded text-[10px] font-bold">
                        <Star size={10} /> Note: {soumission.moyenne.toFixed(1)}/20
                     </div>
                  )}
                </div>
                <ChevronRight size={14} className={`mt-1 transition-transform ${active ? "text-indigo-400 translate-x-1" : "text-slate-300 group-hover:text-slate-400"}`} />
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
};

export default ApprenantSidebar;