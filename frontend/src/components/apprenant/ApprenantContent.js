import React from "react";
import { Activity } from "lucide-react";
import AudioPlayer from "./AudioPlayer";
import FeedbackCard from "./FeedbackCard";
import ExerciceCard from "./ExerciceCard";
import ValidationFooter from "./ValidationFooter";
import FinalStateCard from "./FinalStateCard";

const ApprenantContent = ({ 
  selectedActivite, 
  soumission, 
  isViewMode, 
  isActiviteCompleted,
  isExerciceCompleted,
  onNavigateToExercice,
  onValidateActivite,
  isSending,
  isReadyToComplete
}) => {
  if (!selectedActivite) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center">
        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100">
          <Activity className="h-10 w-10 text-slate-300" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Prêt à apprendre ?</h3>
        <p className="text-slate-400 max-w-xs">Sélectionnez une activité dans le menu de gauche pour commencer votre session.</p>
      </div>
    );
  }

  const remainingExercices = selectedActivite.exercices?.filter(
    ex => !isExerciceCompleted(selectedActivite._id, ex._id)
  ).length || 0;

  const allExercicesCompleted = remainingExercices === 0;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Activité */}
      <div className="mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex-1">
            <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">
              {selectedActivite.titre}
            </h2>
            <p className="text-lg text-slate-500 leading-relaxed max-w-2xl">
              {selectedActivite.description}
            </p>
            {selectedActivite.objectifs?.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {selectedActivite.objectifs.map((obj, i) => (
                  <span key={i} className="text-[10px] font-bold bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full uppercase tracking-wider border border-slate-200">
                    🎯 {obj}
                  </span>
                ))}
              </div>
            )}
          </div>
          {isViewMode && (
            <div className="shrink-0 animate-bounce">
              <div className="px-5 py-2.5 bg-emerald-50 text-emerald-600 rounded-2xl border-2 border-emerald-100 font-black text-sm flex items-center gap-2 shadow-sm uppercase tracking-tighter">
                Activité Validée
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Audio Section */}
      {selectedActivite.audioUrl && (
        <AudioPlayer audioUrl={selectedActivite.audioUrl} title={selectedActivite.titre} />
      )}

      {/* Feedback Formateur */}
      <FeedbackCard soumission={soumission} />

      {/* Exercices */}
      {selectedActivite.exercices?.length > 0 && (
        <div className="space-y-4 mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-black text-slate-900 text-xl tracking-tight">Travaux à réaliser</h3>
            <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full uppercase">
              {selectedActivite.exercices.length} Étapes
            </span>
          </div>
          
          <div className="grid gap-4">
            {selectedActivite.exercices.map((exercice, idx) => {
              const completed = isExerciceCompleted(selectedActivite._id, exercice._id);
              const reponseCorrigee = soumission?.reponses?.find(r => r.exerciceId === exercice._id);
              
              return (
                <ExerciceCard
                  key={exercice._id}
                  exercice={exercice}
                  idx={idx}
                  isCompleted={completed}
                  reponseCorrigee={reponseCorrigee}
                  onNavigate={() => onNavigateToExercice(selectedActivite, exercice)}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Validation */}
      {!isViewMode && !isActiviteCompleted(selectedActivite._id) && (
        <ValidationFooter
          isReadyToComplete={allExercicesCompleted}
          isSending={isSending}
          remainingExercices={remainingExercices}
          onValidate={onValidateActivite}
        />
      )}

      {/* État Final */}
      {isViewMode && (
        <FinalStateCard isCorrige={soumission?.statut === "corrige"} />
      )}
    </div>
  );
};

export default ApprenantContent;