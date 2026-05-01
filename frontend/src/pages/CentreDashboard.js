// pages/CentreDashboard.js
import React, { useState, useEffect } from 'react';
import { Building2, Users, GraduationCap, Calendar, BookOpen, Bell, TrendingUp } from 'lucide-react';

const CentreDashboard = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    formations: 0,
    apprenants: 0,
    formateurs: 0,
    inscriptions: 0
  });

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      setUser(JSON.parse(currentUser));
    }
  }, []);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header avec bienvenue */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Building2 size={32} className="text-purple-600" />
          <h1 className="text-2xl font-bold text-gray-900">
            Tableau de bord - Centre de Formation
          </h1>
        </div>
        <p className="text-gray-500">
          Bienvenue, <span className="font-semibold text-purple-600">{user.nomEtablissement || 'Centre'}</span>
        </p>
        <p className="text-sm text-gray-400 mt-1">
          Matricule: {user.matricule} | Email: {user.email}
        </p>
      </div>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-50 rounded-lg">
              <BookOpen size={24} className="text-purple-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">{stats.formations}</span>
          </div>
          <h3 className="font-semibold text-gray-700">Formations</h3>
          <p className="text-sm text-gray-400 mt-1">Formations disponibles</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Users size={24} className="text-blue-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">{stats.apprenants}</span>
          </div>
          <h3 className="font-semibold text-gray-700">Apprenants</h3>
          <p className="text-sm text-gray-400 mt-1">Apprenants inscrits</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-50 rounded-lg">
              <GraduationCap size={24} className="text-green-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">{stats.formateurs}</span>
          </div>
          <h3 className="font-semibold text-gray-700">Formateurs</h3>
          <p className="text-sm text-gray-400 mt-1">Formateurs partenaires</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-orange-50 rounded-lg">
              <Calendar size={24} className="text-orange-600" />
            </div>
            <span className="text-2xl font-bold text-gray-800">{stats.inscriptions}</span>
          </div>
          <h3 className="font-semibold text-gray-700">Inscriptions</h3>
          <p className="text-sm text-gray-400 mt-1">Nouvelles inscriptions</p>
        </div>
      </div>

      {/* Section À venir */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">Formations à venir</h2>
            <Bell size={20} className="text-gray-400" />
          </div>
          <div className="text-center py-8">
            <Calendar size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Aucune formation planifiée</p>
            <button className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition">
              + Ajouter une formation
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">Activités récentes</h2>
            <TrendingUp size={20} className="text-gray-400" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Nouvelle activité enregistrée</p>
                  <p className="text-xs text-gray-400">Il y a {i} heure(s)</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section d'information */}
      <div className="mt-8 p-4 bg-purple-50 rounded-xl border border-purple-100">
        <p className="text-sm text-purple-700">
          💡 <strong>Astuce :</strong> Vous pouvez gérer vos formations, suivre les inscriptions et communiquer avec vos apprenants depuis ce tableau de bord.
        </p>
      </div>
    </div>
  );
};

export default CentreDashboard;