// src/components/activities/VideoActivity.js
import React, { useState } from 'react';
import { Play, Save, Edit2, Trash2 } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const VideoActivity = ({ activity, formationId, onRefresh }) => {
  const [editing, setEditing] = useState(false);
  const [url, setUrl] = useState(activity.url || '');
  const [description, setDescription] = useState(activity.description || '');

  const saveVideo = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/formations/${formationId}/activites/${activity._id}`,
        { url, description },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEditing(false);
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
      alert("Erreur lors de la sauvegarde");
    }
  };

  const deleteVideo = async () => {
    if (!window.confirm("Supprimer cette vidéo ?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_URL}/formations/${formationId}/activites/${activity._id}`,
        { url: '', description: '' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUrl('');
      setDescription('');
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error("Erreur suppression:", error);
    }
  };

  const getEmbedUrl = (videoUrl) => {
    if (!videoUrl) return null;
    if (videoUrl.includes('youtube.com/watch?v=')) {
      return videoUrl.replace('watch?v=', 'embed/');
    }
    if (videoUrl.includes('youtu.be/')) {
      const videoId = videoUrl.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return videoUrl;
  };

  return (
    <div className="space-y-3">
      {url ? (
        <div className="aspect-video bg-black rounded-lg overflow-hidden">
          <iframe 
            src={getEmbedUrl(url)} 
            className="w-full h-full" 
            allowFullScreen
            title="Vidéo"
          />
        </div>
      ) : (
        <div className="bg-gray-100 rounded-lg p-8 text-center">
          <Play size={48} className="mx-auto text-gray-400" />
          <p className="text-gray-500 mt-2">Aucune vidéo ajoutée</p>
          <p className="text-sm text-gray-400">Ajoutez une URL YouTube</p>
        </div>
      )}

      {description && !editing && (
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      )}

      {editing ? (
        <div className="bg-white rounded-lg border p-4 space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700">URL YouTube</label>
            <input
              type="text"
              placeholder="https://www.youtube.com/watch?v=..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full p-2 border rounded-lg mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Description</label>
            <textarea
              placeholder="Description de la vidéo..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 border rounded-lg mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
              rows="3"
            />
          </div>
          <div className="flex gap-2">
            <button 
              onClick={saveVideo} 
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
        <div className="flex gap-2">
          <button 
            onClick={() => setEditing(true)} 
            className="text-blue-600 text-sm flex items-center gap-1 hover:text-blue-700"
          >
            <Edit2 size={14} /> {url ? "Modifier" : "Ajouter une vidéo"}
          </button>
          {url && (
            <button 
              onClick={deleteVideo} 
              className="text-red-600 text-sm flex items-center gap-1 hover:text-red-700"
            >
              <Trash2 size={14} /> Supprimer
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoActivity;