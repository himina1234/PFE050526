import React from 'react';

const Tabs = ({ activeTab, onTabChange, counts }) => {
  const tabs = [
    { id: 'activites', label: 'Activités', count: counts.activites },
    { id: 'videos', label: 'Vidéos', count: counts.videos },
    { id: 'ressources', label: 'Ressources', count: counts.ressources },
  ];
  return (
    <div className="flex gap-2 mb-6 border-b bg-white rounded-t-xl px-4">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-6 py-3 text-sm font-medium transition-all ${
            activeTab === tab.id 
              ? "border-b-2 text-[#0055a2] border-[#0055a2]" 
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          {tab.label} ({tab.count})
        </button>
      ))}
    </div>
  );
};

export default Tabs;