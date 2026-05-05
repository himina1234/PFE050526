import React from 'react';
import { Plus, Video } from 'lucide-react';
import VideoCard from './VideoCard';

const VideosTab = ({ videos, onAddVideo, onDeleteVideo, deleting }) => {
  if (videos.length === 0) {
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Vidéos</h2>
          <button onClick={onAddVideo} className="px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm flex items-center gap-2">
            <Plus size={16} /> Ajouter
          </button>
        </div>
        <div className="text-center py-12 bg-white rounded-2xl">
          <Video size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucune vidéo</p>
          <button onClick={onAddVideo} className="mt-4 px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm">Ajouter</button>
        </div>
      </div>
    );
  }
  
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Vidéos</h2>
        <button onClick={onAddVideo} className="px-4 py-2 bg-[#0055a2] text-white rounded-lg text-sm flex items-center gap-2">
          <Plus size={16} /> Ajouter
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {videos.map(video => (
          <VideoCard key={video._id} video={video} onDelete={onDeleteVideo} deleting={deleting} />
        ))}
      </div>
    </div>
  );
};

export default VideosTab;