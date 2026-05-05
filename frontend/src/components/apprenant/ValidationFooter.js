import React from "react";
import { AlertCircle, Send, Loader2, CheckCircle } from "lucide-react";

const ValidationFooter = ({ isReadyToComplete, isSending, remainingExercices, onValidate }) => {
  if (!isReadyToComplete) {
    return (
      <div className="sticky bottom-8 z-20">
        <div className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="p-3 bg-amber-50 rounded-2xl text-amber-600">
              <AlertCircle size={24} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Finaliser l'activité</p>
              <p className="text-xs font-bold text-rose-500">
                {remainingExercices} exercices en attente
              </p>
            </div>
          </div>
          <button disabled className="w-full md:w-auto px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest bg-slate-100 text-slate-300 cursor-not-allowed flex items-center justify-center gap-3">
            <Send size={18} /> Envoyer pour correction
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sticky bottom-8 z-20">
      <div className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-sm font-black text-slate-900 uppercase tracking-tight">Tout est prêt !</p>
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Tous les exercices sont complétés</p>
          </div>
        </div>
        <button 
          onClick={onValidate} 
          disabled={isSending} 
          className="w-full md:w-auto px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.02] shadow-xl shadow-indigo-200"
        >
          {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          {isSending ? "Traitement..." : "Envoyer pour correction"}
        </button>
      </div>
    </div>
  );
};

export default ValidationFooter;