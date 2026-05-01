// pages/FormateurDashboard.js - Version corrigée et allégée
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Users, BookOpen, Star, Plus, Edit3, 
  LogOut, Bell, Search, Zap, ChevronRight,
  TrendingUp, Award, Calendar,
  MessageCircle, Settings, HelpCircle,
  BarChart2, CheckCircle, Clock, PlayCircle,
  FileText, Sparkles,
  Trash2, Eye, X, AlertCircle
} from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const FormateurDashboard = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    averageRating: 0,
    completionRate: 0
  });
  const [notifications, setNotifications] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  
  const navigate = useNavigate();

  // Fonction pour obtenir le token
  const getAuthToken = () => localStorage.getItem('token');
  
  // Fonction pour obtenir les headers d'authentification
  const getAuthHeaders = () => ({
    headers: { 
      'Authorization': `Bearer ${getAuthToken()}`,
      'Content-Type': 'application/json'
    }
  });

  // Vérifier l'authentification au chargement
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    const token = localStorage.getItem('token');
    
    if (!savedUser || !token) {
      console.log('❌ Pas d\'utilisateur connecté, redirection vers login');
      navigate('/login');
      return;
    }
    
    setCurrentUser(JSON.parse(savedUser));
    fetchCourses();
    fetchNotifications();
  }, [navigate]);

  // Intercepteur Axios pour gérer les erreurs 401
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
          console.log('🔒 Session expirée, redirection vers login');
          localStorage.removeItem('token');
          localStorage.removeItem('currentUser');
          navigate('/login');
        }
        return Promise.reject(error);
      }
    );
    
    return () => axios.interceptors.response.eject(interceptor);
  }, [navigate]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      if (!token) {
        navigate('/login');
        return;
      }
      
      console.log('📡 Récupération des formations...');
      const response = await axios.get(`${API_URL}/formations`, getAuthHeaders());
      
      if (response.data.success) {
        const coursesData = response.data.data || [];
        setCourses(coursesData);
        
        // Calculer les statistiques
        const totalStudents = coursesData.reduce((acc, c) => acc + (c.students || 0), 0);
        const avgRating = coursesData.reduce((acc, c) => acc + (c.rating || 0), 0) / (coursesData.length || 1);
        
        setStats({
          totalCourses: coursesData.length,
          totalStudents: totalStudents,
          averageRating: avgRating.toFixed(1),
          completionRate: '68%'
        });
      }
    } catch (error) {
      console.error('❌ Erreur chargement cours:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = getAuthToken();
      if (!token) return;
      
      const response = await axios.get(`${API_URL}/notifications`, getAuthHeaders());
      
      if (response.data.success) {
        setNotifications(response.data.data || []);
      }
    } catch (error) {
      console.error('Erreur chargement notifications:', error);
      setNotifications([
        { id: 1, message: 'Bienvenue sur votre tableau de bord formateur', time: new Date(), read: false, type: 'info' }
      ]);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleCreateCourse = () => {
    navigate('/formations/new');
  };

  const handleEditCourse = (courseId) => {
    navigate(`/formations/edit/${courseId}`);
  };

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;
    
    try {
      await axios.delete(`${API_URL}/formations/${courseToDelete}`, getAuthHeaders());
      await fetchCourses();
      setShowDeleteModal(false);
      setCourseToDelete(null);
      addNotification('Cours supprimé avec succès', 'success');
    } catch (error) {
      console.error('Erreur suppression:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      } else {
        alert('Erreur lors de la suppression du cours');
      }
    }
  };

  const addNotification = (message, type = 'info') => {
    const newNotif = {
      id: Date.now(),
      message,
      time: new Date(),
      read: false,
      type
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(notif => 
      notif.id === id ? { ...notif, read: true } : notif
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notif => ({ ...notif, read: true })));
  };

  const handleViewCourse = (courseId) => {
    navigate(`/formations/${courseId}`);
  };

  const handleChatClick = () => {
    navigate('/chat');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const statsData = [
    { label: 'Cours créés', value: stats.totalCourses, icon: BookOpen, color: 'from-blue-500 to-blue-600', bgColor: 'bg-blue-50', textColor: 'text-blue-600' },
    { label: 'Total apprenants', value: stats.totalStudents, icon: Users, color: 'from-green-500 to-green-600', bgColor: 'bg-green-50', textColor: 'text-green-600' },
    { label: 'Note moyenne', value: stats.averageRating, icon: Star, color: 'from-yellow-500 to-yellow-600', bgColor: 'bg-yellow-50', textColor: 'text-yellow-600' },
    { label: "Taux d'achèvement", value: stats.completionRate, icon: TrendingUp, color: 'from-purple-500 to-purple-600', bgColor: 'bg-purple-50', textColor: 'text-purple-600' }
  ];

  const getStatusBadge = (status) => {
    if (status === 'actif' || status === 'active') {
      return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1"><CheckCircle size={12} /> Actif</span>;
    }
    return <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium flex items-center gap-1"><Clock size={12} /> Brouillon</span>;
  };

  const filteredCourses = courses.filter(course => 
    course.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.domaine?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Vérifier si l'utilisateur est connecté
  if (!currentUser) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-yellow-500"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap className="text-yellow-500 animate-pulse" size={24} />
          </div>
          <p className="text-white mt-4 text-sm">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      <main className="p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Tableau de bord</h1>
              <p className="text-gray-500">Bienvenue, {currentUser.prenom} ! Voici l'aperçu de votre activité</p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Recherche */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Rechercher un cours..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 w-64 text-sm"
                />
              </div>

              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <Bell size={20} className="text-gray-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                      <h3 className="font-semibold text-gray-800">Notifications</h3>
                      <button onClick={markAllAsRead} className="text-xs text-blue-600 hover:text-blue-700">
                        Tout marquer lu
                      </button>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          <Bell size={32} className="mx-auto mb-2 text-gray-300" />
                          <p className="text-sm">Aucune notification</p>
                        </div>
                      ) : (
                        notifications.map(notif => (
                          <div 
                            key={notif.id}
                            onClick={() => markAsRead(notif.id)}
                            className={`p-4 border-b border-gray-50 cursor-pointer transition-colors ${!notif.read ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                          >
                            <p className="text-sm text-gray-800">{notif.message}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(notif.time).toLocaleString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Bouton Chat */}
              <button
                onClick={handleChatClick}
                className="relative p-2 text-gray-600 hover:text-blue-600 transition rounded-xl hover:bg-gray-100"
              >
                <MessageCircle size={20} />
              </button>

              {/* Bouton Déconnexion */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl transition-all"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statsData.map((stat, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 ${stat.bgColor} rounded-xl group-hover:scale-110 transition-transform`}>
                    <stat.icon className={stat.textColor} size={24} />
                  </div>
                  <span className="text-2xl font-bold text-gray-800">{stat.value}</span>
                </div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <div className="mt-3 h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r ${stat.color} rounded-full`} style={{ width: '70%' }}></div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 mb-8 text-white">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="text-xl font-bold mb-2">Créez un nouveau cours</h3>
                <p className="text-blue-100 text-sm">Partagez vos connaissances avec vos apprenants</p>
              </div>
              <button 
                onClick={handleCreateCourse}
                className="px-6 py-3 bg-white text-blue-600 rounded-xl font-medium hover:bg-yellow-500 hover:text-blue-600 transition-all flex items-center gap-2"
              >
                <Plus size={18} />
                Créer un cours
              </button>
            </div>
          </div>

          {/* Mes Cours */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <BookOpen size={20} className="text-blue-600" />
                  Mes cours
                </h2>
              </div>
            </div>
            
            <div className="p-6">
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredCourses.map(course => (
                    <div key={course._id || course.id} className="group bg-gray-50 rounded-xl overflow-hidden hover:shadow-lg transition-all">
                      <div className="relative h-48 overflow-hidden">
                        {course.image ? (
                          <img 
                            src={course.image} 
                            alt={course.titre}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                            <BookOpen size={48} className="text-white/50" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                        <div className="absolute top-4 right-4">
                          {getStatusBadge(course.statut)}
                        </div>
                        <div className="absolute bottom-4 left-4 right-4">
                          <span className="inline-block px-2 py-1 bg-white/20 backdrop-blur-sm rounded-lg text-xs text-white font-medium">
                            {course.domaine || 'Non catégorisé'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-lg font-bold text-gray-800 mb-1">{course.titre}</h3>
                            <p className="text-sm text-gray-500 line-clamp-2">{course.description}</p>
                          </div>
                          <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                            <Star size={14} className="fill-yellow-500 text-yellow-500" />
                            <span className="text-sm font-medium text-yellow-700">{course.rating || 4.5}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Users size={14} /> {course.students || 0} apprenants
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText size={14} /> {course.lessons || 0} leçons
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={14} /> {course.duree || 'N/A'}
                          </span>
                        </div>
                        
                        <div className="mb-4">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">Progression</span>
                            <span className="font-medium text-blue-600">{course.progress || 0}%</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all"
                              style={{ width: `${course.progress || 0}%` }}
                            ></div>
                          </div>
                        </div>
                        
                        <div className="flex gap-3">
                          <button 
                            onClick={() => handleEditCourse(course._id || course.id)}
                            className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                          >
                            <Edit3 size={16} />
                            Modifier
                          </button>
                          <button 
                            onClick={() => handleViewCourse(course._id || course.id)}
                            className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium text-sm hover:bg-blue-500 hover:text-white transition-colors flex items-center justify-center gap-2"
                          >
                            <Eye size={16} />
                            Voir
                          </button>
                        </div>
                        
                        {course.nextLesson && (
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <p className="text-xs text-gray-500 flex items-center gap-2">
                              <Sparkles size={12} className="text-yellow-500" />
                              Prochaine leçon: {course.nextLesson}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {!loading && filteredCourses.length === 0 && (
                <div className="text-center py-12">
                  <BookOpen className="mx-auto text-gray-400 mb-4" size={48} />
                  <p className="text-gray-500">Aucun cours trouvé</p>
                  <button 
                    onClick={handleCreateCourse}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                  >
                    Créer mon premier cours
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Activité récente et recommandations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            {/* Activité récente */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <TrendingUp size={18} className="text-blue-600" />
                Activité récente
              </h3>
              <div className="space-y-4">
                {courses.slice(0, 3).map((course, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users size={18} className="text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">Cours: {course.titre}</p>
                      <p className="text-xs text-gray-500">Dernière activité récente</p>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(course.updatedAt || Date.now()).toLocaleDateString()}
                    </span>
                  </div>
                ))}
                {courses.length === 0 && (
                  <p className="text-center text-gray-500 py-8">Aucune activité récente</p>
                )}
              </div>
            </div>

            {/* Conseils */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Zap size={18} className="text-yellow-500" />
                Conseils du jour
              </h3>
              <div className="space-y-4">
                <div className="bg-white/60 rounded-xl p-3">
                  <p className="text-sm text-gray-700">🎯 Interagissez avec vos apprenants pour améliorer l'engagement</p>
                </div>
                <div className="bg-white/60 rounded-xl p-3">
                  <p className="text-sm text-gray-700">📊 Utilisez les statistiques pour suivre la progression</p>
                </div>
                <div className="bg-white/60 rounded-xl p-3">
                  <p className="text-sm text-gray-700">✨ Mettez à jour vos cours régulièrement</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modal de confirmation suppression */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle size={20} className="text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">Confirmer la suppression</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Êtes-vous sûr de vouloir supprimer ce cours ? Cette action est irréversible.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleDeleteCourse}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormateurDashboard;