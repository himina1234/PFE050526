import React from "react";
import { Award, MessageSquare, Star } from "lucide-react";

const FeedbackCard = ({ soumission }) => {
  if (!soumission || soumission.statut !== "corrige") return null;

  return (
    <div className="bg-indigo-600 rounded-3xl p-8 mb-10 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10"><Award size={120} /></div>
      <h3 className="text-lg font-black mb-6 flex items-center gap-2 uppercase tracking-widest text-indigo-200">
        Correction & Feedback
      </h3>
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white/10 rounded-2xl p-6 border border-white/10">
          <p className="text-xs font-bold text-indigo-200 uppercase tracking-widest mb-2">Note Globale</p>
          <p className="text-4xl font-black">{soumission.moyenne?.toFixed(1)}/20</p>
        </div>
        <div className="md:col-span-2 bg-white/10 rounded-2xl p-6 border border-white/10">
          <p className="text-xs font-bold text-indigo-200 uppercase tracking-widest mb-2 flex items-center gap-2">
            <MessageSquare size={14} /> Commentaire du formateur
          </p>
          <p className="text-sm font-medium leading-relaxed italic opacity-90">
            "{soumission.feedback || "Excellent travail, continuez ainsi !"}"
          </p>
        </div>
      </div>
      <div className="space-y-2">
        {soumission.reponses?.map((rep, idx) => (
          <div key={idx} className="flex justify-between items-center py-3 px-4 bg-indigo-700/50 rounded-xl text-xs font-bold border border-indigo-500/30">
            <span className="opacity-70 truncate mr-4">Exercice {idx + 1}: {rep.exerciceTitre}</span>
            <span className="shrink-0 bg-white text-indigo-700 px-2 py-1 rounded shadow-sm">{rep.note ? `${rep.note}/20` : "—"}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeedbackCard;