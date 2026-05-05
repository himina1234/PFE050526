// src/components/activities/GenericActivity.js
import React, { useState } from 'react';
import { Save, Edit2 } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const GenericActivity = ({ activity, formationId, onRefresh }) => {
  const [editing, setEditing] = useState(false);
  const [description, setDescription] = useState(activity.description || '');
  const [consigne, setConsigne] = useState(activity.consigne || '');
  const [contenu, setContenu] = useState(activity.contenu || '');

  const saveContent = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/formations/${formationId}/activites/${activity._id}`,
        { description, consigne, contenu },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEditing(false);
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
      alert("Erreur lors de la sauvegarde");
    }
  };

  return (
    <div className="space-y-3">
      {editing ? (
        <div className="bg-white rounded-lg border p-4 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              rows="3"
              placeholder="Décrivez l'activité..."
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Consigne</label>
            <textarea
              value={consigne}
              onChange={(e) => setConsigne(e.target.value)}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              rows="3"
              placeholder="Instructions pour les apprenants..."
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Contenu</label>
            <textarea
              value={contenu}
              onChange={(e) => setContenu(e.target.value)}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              rows="5"
              placeholder="Contenu détaillé de l'activité..."
            />
          </div>
          <div className="flex gap-2">
            <button 
              onClick={saveContent} 
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Save size={16} /> Enregistrer
            </button>
            <button 
              onClick={() => setEditing(false)} 
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <>
          {activity.description && (
            <div className="bg-white rounded-lg border p-3">
              <p className="text-sm font-medium text-gray-700 mb-1">📝 Description</p>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{activity.description}</p>
            </div>
          )}
          {activity.consigne && (
            <div className="bg-white rounded-lg border p-3">
              <p className="text-sm font-medium text-gray-700 mb-1">📋 Consigne</p>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{activity.consigne}</p>
            </div>
          )}
          {activity.contenu && (
            <div className="bg-white rounded-lg border p-3">
              <p className="text-sm font-medium text-gray-700 mb-1">📚 Contenu</p>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{activity.contenu}</p>
            </div>
          )}
          {!activity.description && !activity.consigne && !activity.contenu && (
            <div className="bg-white rounded-lg border p-8 text-center">
              <p className="text-gray-500">Aucun contenu pour cette activité</p>
              <button 
                onClick={() => setEditing(true)} 
                className="mt-3 text-blue-600 text-sm hover:underline"
              >
                + Ajouter du contenu
              </button>
            </div>
          )}
          {(activity.description || activity.consigne || activity.contenu) && (
            <button 
              onClick={() => setEditing(true)} 
              className="text-blue-600 text-sm flex items-center gap-1 hover:text-blue-700"
            >
              <Edit2 size={14} /> Modifier
            </button>
          )}
        </>
      )}
    </div>
  );
};

export default GenericActivity;