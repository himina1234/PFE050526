import React from "react";
import { Award, Trophy } from "lucide-react";

const FinalStateCard = ({ isCorrige }) => {
  return (
    <div className={`p-10 rounded-3xl text-center border-2 border-dashed ${
      isCorrige
      ? "bg-violet-50 border-violet-200"
      : "bg-emerald-50 border-emerald-200"
    }`}>
      <div className="w-20 h-20 mx-auto bg-white rounded-full shadow-lg flex items-center justify-center mb-6">
        {isCorrige 
          ? <Award size={40} className="text-violet-600" />
          : <Trophy size={40} className="text-emerald-500" />
        }
      </div>
      <h4 className={`text-2xl font-black mb-2 tracking-tight ${
        isCorrige ? "text-violet-900" : "text-emerald-900"
      }`}>
        {isCorrige ? "Activité Corrigée !" : "Travail Envoyé !"}
      </h4>
      <p className="text-slate-500 font-medium max-w-sm mx-auto">
        {isCorrige 
          ? "Vous pouvez consulter les détails de votre note en haut de la page." 
          : "Votre formateur a été notifié. Vous recevrez une alerte dès que votre copie sera corrigée."}
      </p>
    </div>
  );
};

export default FinalStateCard;