// src/components/formation/FormationInfo.js
import React from 'react';
import { Calendar, Clock, Users } from 'lucide-react';

const FormationInfo = ({ formation, apprenantsCount }) => {
  if (!formation) return null;
  
  return (
    <div className="bg-gradient-to-r from-[#0055a2] to-[#003366] rounded-2xl shadow-lg p-6 text-white w-full">
      <h1 className="text-2xl font-bold mb-2">{formation.titre}</h1>
      <p className="text-white/90 mb-4">{formation.description}</p>
      <div className="flex flex-wrap gap-4 text-sm">
        <span className="flex items-center gap-1"><Calendar size={14} /> Début: {formation.dateDebut ? new Date(formation.dateDebut).toLocaleDateString("fr-FR") : "Non définie"}</span>
        <span className="flex items-center gap-1"><Clock size={14} /> Durée: {formation.duree}</span>
        <span className="flex items-center gap-1"><Users size={14} /> {apprenantsCount} apprenant(s)</span>
      </div>
    </div>
  );
};

export default FormationInfo;