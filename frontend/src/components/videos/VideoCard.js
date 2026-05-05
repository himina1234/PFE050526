import React, { useState } from 'react';
import { Trash2, Play, Video as VideoIcon, ExternalLink, Clock, Eye } from 'lucide-react';

const VideoCard = ({ video, onDelete, deleting }) => {
  const [isHovered, setIsHovered] = useState(false);

  const getVideoEmbedUrl = (url, platform) => {
    if (platform === "youtube") {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);
      const videoId = match && match[2].length === 11 ? match[2] : null;
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    }
    return url;
  };

  // Générer une vue aléatoire
  const views = Math.floor(Math.random() * 500) + 50;

  return (
    <div 
      className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-400 hover:-translate-y-1.5"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Vidéo Container */}
      <div className="relative aspect-video bg-gradient-to-br from-gray-900 to-gray-800 cursor-pointer overflow-hidden">
        {video.thumbnail ? (
          <>
            <img 
              src={video.thumbnail} 
              alt={video.titre} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            {/* Overlay sombre au hover */}
            <div className={`absolute inset-0 bg-black/40 transition-opacity duration-400 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />
            
            {/* Bouton play central */}
            <div className={`absolute inset-0 flex items-center justify-center transition-all duration-400 ${isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
              <a 
                href={video.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-14 h-14 bg-white rounded-full flex items-center justify-center hover:bg-white/90 hover:scale-110 transition-all duration-300 shadow-xl"
              >
                <Play size={24} className="text-black ml-1" />
              </a>
            </div>
          </>
        ) : (
          <iframe 
            src={getVideoEmbedUrl(video.url, video.platform)} 
            className="w-full h-full" 
            frameBorder="0" 
            allowFullScreen 
            title={video.titre} 
          />
        )}
        
        {/* Badge plateforme */}
        <div className="absolute top-3 left-3">
          <div className="px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg text-white text-xs font-medium flex items-center gap-1.5">
            {video.platform === "youtube" && (
              <svg className="w-3 h-3 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.376.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.376-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/>
                <path d="M9.545 15.568l6.818-3.568-6.818-3.568v7.136z" fill="white"/>
              </svg>
            )}
            <span className="capitalize">{video.platform || "vidéo"}</span>
          </div>
        </div>

        {/* Durée */}
        {video.duree && (
          <div className="absolute bottom-3 right-3 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-md text-white text-xs">
            {video.duree}
          </div>
        )}

        {/* Vues */}
        <div className="absolute bottom-3 left-3 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-md text-white text-xs flex items-center gap-1">
          <Eye size={10} />
          {views} vues
        </div>
      </div>

      {/* Contenu texte */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-800 text-base line-clamp-1 group-hover:text-[#0055a2] transition-colors duration-300">
          {video.titre}
        </h3>
        
        <p className="text-sm text-gray-500 line-clamp-2 mt-1.5 leading-relaxed">
          {video.description || "Aucune description disponible pour cette vidéo."}
        </p>
        
        {/* Boutons d'action */}
        <div className="flex gap-2 mt-4">
          <a 
            href={video.url} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex-1 py-2.5 bg-gradient-to-r from-[#0055a2] to-[#003366] text-white rounded-xl text-sm font-medium text-center hover:shadow-md hover:scale-[1.01] transition-all duration-300 flex items-center justify-center gap-2"
          >
            <ExternalLink size={14} /> Regarder
          </a>
          <button 
            onClick={() => onDelete(video._id)} 
            disabled={deleting}
            className="px-4 py-2.5 bg-red-50 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100 hover:text-red-700 transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
          >
            <Trash2 size={14} /> Supprimer
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;