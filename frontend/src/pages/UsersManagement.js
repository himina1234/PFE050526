// src/pages/UsersManagement.js - Version CORRIGÉE (copiez-collez ce code)

import React, { useState, useEffect } from 'react';
import ImportExcel from '../components/Users/ImportExcel';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import axios from 'axios';
import * as XLSX from 'xlsx';

import { saveAs } from 'file-saver';
import { 
  Users, UserPlus, GraduationCap, Crown, Search, 
  Trash2, Key, RefreshCw, Download, 
  ChevronLeft, ChevronRight, Eye,
  Power, PowerOff, 
  ShieldCheck, ShieldAlert,
  X, Filter, Check, Building2, AlertTriangle
} from 'lucide-react';

// ✅ Configuration de l'API - CORRIGÉE
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
// ✅ IMPORTANT: BASE_URL doit être SANS /api
const BASE_URL = 'http://localhost:5000';

// ✅ Fonction getRoleBadge
const getRoleBadge = (role) => {
  const badges = {
    admin: { icon: Crown, text: 'Admin', class: 'bg-red-500' },
    formateur: { icon: GraduationCap, text: 'Formateur', class: 'bg-blue-500' },
    apprenant: { icon: Users, text: 'Apprenant', class: 'bg-emerald-500' },
    centre: { icon: Building2, text: 'Centre', class: 'bg-purple-500' }
  };
  return badges[role] || badges.apprenant;
};

// ✅ Fonction CORRIGÉE pour obtenir l'URL de l'avatar (comme dans Sidebar)
const getAvatarUrl = (user) => {
  if (!user) return null;
  if (!user.avatar) return null;
  
  // Si c'est déjà une URL complète
  if (user.avatar.startsWith('http://') || user.avatar.startsWith('https://')) {
    return user.avatar;
  }
  
  // Construire l'URL complète (comme dans Sidebar)
  return `${BASE_URL}${user.avatar}`;
};

// ✅ Composant Avatar
const UserAvatar = ({ user, size = 'md' }) => {
  const [imageError, setImageError] = useState(false);
  const avatarUrl = getAvatarUrl(user);
  
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
    xl: 'w-12 h-12 text-lg'
  };
  
  const getInitials = () => {
    if (user.role === 'centre') {
      return user.nomEtablissement?.charAt(0).toUpperCase() || 'C';
    }
    const firstInitial = user.prenom?.charAt(0).toUpperCase() || '';
    const lastInitial = user.nom?.charAt(0).toUpperCase() || '';
    return `${firstInitial}${lastInitial}` || '?';
  };
  
  const getAvatarColor = () => {
    const colors = {
      admin: 'from-red-500 to-red-600',
      formateur: 'from-blue-500 to-blue-600',
      apprenant: 'from-emerald-500 to-emerald-600',
      centre: 'from-purple-500 to-purple-600'
    };
    return colors[user.role] || 'from-gray-500 to-gray-600';
  };
  
  if (avatarUrl && !imageError) {
    return (
      <img 
        src={avatarUrl} 
        alt={getInitials()}
        className={`${sizeClasses[size]} rounded-lg object-cover bg-gray-100`}
        onError={() => setImageError(true)}
        loading="lazy"
      />
    );
  }
  
  return (
    <div className={`${sizeClasses[size]} bg-gradient-to-br ${getAvatarColor()} rounded-lg flex items-center justify-center text-white font-bold shadow-sm`}>
      {getInitials()}
    </div>
  );
};

const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showImportModal, setShowImportModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [validationFilter, setValidationFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(null);
  const [resettingPassword, setResettingPassword] = useState(null);
  const [activatingUser, setActivatingUser] = useState(null);
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [deletingUser, setDeletingUser] = useState(null);
  
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [isDeletingMultiple, setIsDeletingMultiple] = useState(false);
  const [selectAll, setSelectAll] = useState(false);

  const itemsPerPage = 10;

  const getAuthToken = () => localStorage.getItem('token');
  const getAuthHeaders = () => ({ headers: { 'Authorization': `Bearer ${getAuthToken()}` } });

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) setCurrentAdmin(JSON.parse(currentUser));
    loadUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, roleFilter, statusFilter, validationFilter, users]);

  useEffect(() => {
    if (selectAll) {
      setSelectedUsers(currentUsers.map(user => user.id || user._id));
    } else {
      setSelectedUsers([]);
    }
  }, [selectAll, currentPage, filteredUsers]);

  const loadUsers = async () => {
    setIsLoading(true);
    const token = getAuthToken();
    if (!token) {
      setError("Vous devez être connecté");
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${API_URL}/users`, getAuthHeaders());
      if (response.data.success) {
        const nonAdminUsers = response.data.data.filter(user => user.role !== 'admin');
        setUsers(nonAdminUsers);
      }
    } catch (err) {
      console.error('Erreur:', err);
      if (err.response?.status === 401) {
        setError("Session expirée");
        localStorage.removeItem('token');
        setTimeout(() => window.location.href = '/login', 2000);
      } else {
        setError(err.response?.data?.message || "Impossible de charger les utilisateurs");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];
    
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.matricule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.nomEtablissement?.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    if (roleFilter !== 'all') filtered = filtered.filter(user => user.role === roleFilter);
    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => statusFilter === 'active' ? user.isActive === true : user.isActive === false);
    }
    if (validationFilter !== 'all') {
      filtered = filtered.filter(user => validationFilter === 'validated' ? user.isEmailValidated === true : user.isEmailValidated === false);
    }
    
    setFilteredUsers(filtered);
    setCurrentPage(1);
    setSelectedUsers([]);
    setSelectAll(false);
  };

  const handleImportComplete = (importedData) => {
    loadUsers();
    setShowImportModal(false);
    setSuccess(`${importedData?.created?.length || 0} utilisateur(s) importé(s). Un email de validation leur a été envoyé.`);
    setTimeout(() => setSuccess(null), 5000);
  };

  const activateUser = async (userId) => {
    const user = users.find(u => u.id === userId || u._id === userId);
    if (!user) return;
    
    if (!user.isEmailValidated) {
      setError("Cet utilisateur n'a pas encore validé son email.");
      return;
    }
    
    setActivatingUser(userId);
    try {
      const response = await axios.put(`${API_URL}/admin/activate-user/${userId}`, {}, getAuthHeaders());
      if (response.data.success) {
        loadUsers();
        setSuccess(`✅ Compte de ${user.prenom || user.nomEtablissement} ${user.nom} activé avec succès.`);
        setTimeout(() => setSuccess(null), 4000);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'activation");
    } finally {
      setActivatingUser(null);
    }
  };

  const toggleUserStatus = async (userId) => {
    const user = users.find(u => u.id === userId || u._id === userId);
    if (!user) return;

    const newStatus = user.isActive ? 'inactif' : 'actif';
    
    setTogglingStatus(userId);
    try {
      const response = await axios.put(`${API_URL}/users/${userId}/status`, { status: newStatus }, getAuthHeaders());
      if (response.data.success) {
        loadUsers();
        setSuccess(`Compte ${newStatus === 'actif' ? 'activé' : 'désactivé'} avec succès`);
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors du changement de statut");
    } finally {
      setTogglingStatus(null);
    }
  };

  const deleteUser = async (userId) => {
    const userToDelete = users.find(u => u.id === userId || u._id === userId);
    if (!userToDelete) return;
    
    const displayName = userToDelete.role === 'centre' 
      ? userToDelete.nomEtablissement 
      : `${userToDelete?.prenom} ${userToDelete?.nom}`;
    
    if (!window.confirm(`Supprimer définitivement ${displayName} ? Cette action est irréversible.`)) return;

    setDeletingUser(userId);
    try {
      const response = await axios.delete(`${API_URL}/users/${userId}`, getAuthHeaders());
      if (response.data.success) {
        setSuccess(`✅ ${displayName} a été supprimé avec succès`);
        await loadUsers();
      } else {
        setError(response.data.message || "Erreur lors de la suppression");
      }
    } catch (err) {
      console.error('Erreur suppression:', err);
      setError(err.response?.data?.message || "Erreur lors de la suppression");
    } finally {
      setDeletingUser(null);
    }
  };

  const deleteMultipleUsers = async () => {
    if (selectedUsers.length === 0) return;
    
    setIsDeletingMultiple(true);
    let successCount = 0;
    let errorCount = 0;
    
    for (const userId of selectedUsers) {
      try {
        const response = await axios.delete(`${API_URL}/users/${userId}`, getAuthHeaders());
        if (response.data.success) {
          successCount++;
        } else {
          errorCount++;
        }
      } catch (err) {
        errorCount++;
        console.error(`Erreur suppression ${userId}:`, err);
      }
    }
    
    await loadUsers();
    setSelectedUsers([]);
    setSelectAll(false);
    setShowBulkDeleteModal(false);
    setIsDeletingMultiple(false);
    
    if (successCount > 0) {
      setSuccess(`✅ ${successCount} utilisateur(s) supprimé(s) avec succès${errorCount > 0 ? `, ${errorCount} erreur(s)` : ''}`);
      setTimeout(() => setSuccess(null), 5000);
    } else {
      setError(`❌ Erreur lors de la suppression des utilisateurs`);
    }
  };

  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId);
      } else {
        return [...prev, userId];
      }
    });
    setSelectAll(false);
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 10; i++) password += chars.charAt(Math.floor(Math.random() * chars.length));
    return password;
  };

  const resetPassword = async (userId) => {
    const user = users.find(u => u.id === userId || u._id === userId);
    if (!user) return;

    const newPassword = generatePassword();
    setResettingPassword(userId);
    try {
      await axios.put(`${API_URL}/users/${userId}/reset-password`, { newPassword }, getAuthHeaders());
      const displayName = user.role === 'centre' ? user.nomEtablissement : `${user.prenom} ${user.nom}`;
      alert(`✅ Nouveau mot de passe pour ${displayName}:\n\n${newPassword}\n\n⚠️ Veuillez le communiquer à l'utilisateur.`);
      setSuccess("Mot de passe réinitialisé");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError("Erreur lors de la réinitialisation");
    } finally {
      setResettingPassword(null);
    }
  };

  const exportUsers = () => {
    setExporting(true);
    try {
      const exportData = users.map(user => ({
        'Matricule': user.matricule,
        'Nom': user.role === 'centre' ? user.nomEtablissement : user.nom,
        'Prénom': user.role === 'centre' ? '-' : (user.prenom || ''),
        'Nom Établissement': user.nomEtablissement || '',
        'Email': user.email || '',
        'Téléphone': user.telephone || '',
        'Rôle': user.role === 'admin' ? 'Administrateur' : user.role === 'formateur' ? 'Formateur' : user.role === 'centre' ? 'Centre de Formation' : 'Apprenant',
        'Statut': user.isActive ? 'Actif' : 'Inactif',
        'Email Validé': user.isEmailValidated ? 'Oui' : 'Non',
        'Date création': user.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR') : ''
      }));
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Utilisateurs");
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      saveAs(new Blob([excelBuffer]), `utilisateurs_${new Date().toISOString().split('T')[0]}.xlsx`);
      setSuccess(`${users.length} utilisateurs exportés`);
    } catch (err) {
      setError("Erreur lors de l'export");
    } finally {
      setExporting(false);
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const currentUsers = filteredUsers.slice(indexOfLastItem - itemsPerPage, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Utilisateurs</h1>
              <p className="text-sm text-gray-500 mt-1">Gérez les comptes (Administrateurs exclus)</p>
              <p className="text-xs text-gray-400 mt-1">{users.length} utilisateur(s) au total</p>
            </div>
            <div className="flex gap-2 sm:gap-3">
              {selectedUsers.length > 0 && (
                <button
                  onClick={() => setShowBulkDeleteModal(true)}
                  className="px-4 sm:px-5 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all flex items-center gap-2 text-sm font-medium shadow-sm"
                >
                  <Trash2 size={16} />
                  Supprimer ({selectedUsers.length})
                </button>
              )}
              <button
                onClick={exportUsers}
                disabled={exporting}
                className="px-4 sm:px-5 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all flex items-center gap-2 text-sm font-medium disabled:opacity-50 shadow-sm"
              >
                {exporting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-600 border-t-transparent"></div>
                ) : (
                  <Download size={16} />
                )}
                <span className="hidden sm:inline">Exporter</span>
              </button>
              <button
                onClick={() => setShowImportModal(true)}
                className="px-4 sm:px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 text-sm font-medium shadow-sm"
              >
                <UserPlus size={16} />
                <span className="hidden sm:inline">Importer</span>
              </button>
            </div>
          </div>
        </div>

        {/* Messages */}
        {success && (
          <div className="mb-4 p-3 sm:p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
            <Check size={18} className="text-emerald-600 flex-shrink-0" />
            <p className="text-emerald-700 text-sm flex-1">{success}</p>
            <button onClick={() => setSuccess(null)} className="text-emerald-600 hover:text-emerald-800">
              <X size={16} />
            </button>
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
            <ShieldAlert size={18} className="text-red-600 flex-shrink-0" />
            <p className="text-red-700 text-sm flex-1">{error}</p>
            <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Barre de recherche et filtres */}
        <div className="bg-white rounded-xl border border-gray-200 p-3 sm:p-4 mb-6 shadow-sm">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
              />
            </div>
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <Filter size={18} className="text-gray-600" />
            </button>
            <button
              onClick={() => { setSearchTerm(''); setRoleFilter('all'); setStatusFilter('all'); setValidationFilter('all'); }}
              className="px-3 py-2 text-gray-500 hover:text-indigo-600 rounded-lg hover:bg-gray-50"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          <div className={`${showMobileFilters ? 'flex' : 'hidden'} lg:flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100`}>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="all">Tous les rôles</option>
              <option value="apprenant">Apprenants</option>
              <option value="formateur">Formateurs</option>
              <option value="centre">Centres de Formation</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="all">Tous statuts</option>
              <option value="active">Actifs</option>
              <option value="inactive">Inactifs</option>
            </select>
            <select value={validationFilter} onChange={(e) => setValidationFilter(e.target.value)} className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white">
              <option value="all">Validation: tous</option>
              <option value="validated">Email validé</option>
              <option value="not_validated">Email non validé</option>
            </select>
          </div>
        </div>

        {/* Tableau des utilisateurs */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500">
                    <input
                      type="checkbox"
                      checked={selectAll && currentUsers.length > 0}
                      onChange={(e) => setSelectAll(e.target.checked)}
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Utilisateur</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Matricule</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rôle</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Validation</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {currentUsers.map((user) => (
                  <UserRowDesktop
                    key={user.id || user._id}
                    user={user}
                    isSelected={selectedUsers.includes(user.id || user._id)}
                    onSelect={toggleUserSelection}
                    currentAdmin={currentAdmin}
                    activatingUser={activatingUser}
                    togglingStatus={togglingStatus}
                    resettingPassword={resettingPassword}
                    deletingUser={deletingUser}
                    onActivate={activateUser}
                    onToggleStatus={toggleUserStatus}
                    onResetPassword={resetPassword}
                    onDelete={deleteUser}
                    onView={setSelectedUser}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-gray-100">
            {currentUsers.map((user) => (
              <UserCardMobile
                key={user.id || user._id}
                user={user}
                isSelected={selectedUsers.includes(user.id || user._id)}
                onSelect={toggleUserSelection}
                currentAdmin={currentAdmin}
                activatingUser={activatingUser}
                togglingStatus={togglingStatus}
                resettingPassword={resettingPassword}
                deletingUser={deletingUser}
                onActivate={activateUser}
                onToggleStatus={toggleUserStatus}
                onResetPassword={resetPassword}
                onDelete={deleteUser}
                onView={setSelectedUser}
              />
            ))}
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12 sm:py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users size={28} className="text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">Aucun utilisateur trouvé</p>
              <button onClick={() => setShowImportModal(true)} className="mt-4 px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
                Importer des utilisateurs
              </button>
            </div>
          )}

          {totalPages > 1 && (
            <div className="px-4 sm:px-6 py-3 border-t border-gray-200 flex items-center justify-between">
              <p className="text-xs sm:text-sm text-gray-500">Page {currentPage} / {totalPages}</p>
              <div className="flex gap-2">
                <button onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1} className="p-1.5 sm:p-2 border border-gray-200 rounded-lg disabled:opacity-50 hover:bg-gray-50">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages} className="p-1.5 sm:p-2 border border-gray-200 rounded-lg disabled:opacity-50 hover:bg-gray-50">
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal de confirmation suppression multiple */}
      {showBulkDeleteModal && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowBulkDeleteModal(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle size={24} className="text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Confirmer la suppression</h3>
              </div>
              
              <p className="text-gray-600 mb-2">
                Êtes-vous sûr de vouloir supprimer <strong className="text-red-600">{selectedUsers.length} utilisateur(s)</strong> ?
              </p>
              <p className="text-sm text-gray-500 mb-6">
                Cette action est irréversible et supprimera définitivement tous les comptes sélectionnés.
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowBulkDeleteModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={deleteMultipleUsers}
                  disabled={isDeletingMultiple}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isDeletingMultiple ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      Suppression...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Supprimer
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          currentAdmin={currentAdmin}
          activatingUser={activatingUser}
          onClose={() => setSelectedUser(null)}
          onActivate={activateUser}
          onResetPassword={resetPassword}
        />
      )}

      {showImportModal && (
        <ImportExcel onClose={() => setShowImportModal(false)} onImportComplete={handleImportComplete} />
      )}
    </div>
  );
};

// ✅ Composant ligne tableau desktop
const UserRowDesktop = ({ user, isSelected, onSelect, currentAdmin, activatingUser, togglingStatus, resettingPassword, deletingUser, onActivate, onToggleStatus, onResetPassword, onDelete, onView }) => {
  const roleBadge = getRoleBadge(user.role);
  const RoleIcon = roleBadge.icon;
  const needsAdminActivation = user.isEmailValidated === true && user.isActive === false;
  const userId = user.id || user._id;

  const displayName = user.role === 'centre' 
    ? user.nomEtablissement 
    : `${user.prenom || ''} ${user.nom || ''}`.trim();

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-3 py-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(userId)}
          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
        />
      </td>
      <td className="px-6 py-3">
        <div className="flex items-center gap-3">
          <UserAvatar user={user} size="md" />
          <div>
            <p className="font-medium text-gray-900 text-sm">
              {displayName}
            </p>
            {user.role === 'centre' && user.email && (
              <p className="text-xs text-gray-400">{user.email}</p>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-3">
        <code className="text-xs font-mono font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">{user.matricule}</code>
      </td>
      <td className="px-6 py-3">
        <div className="text-xs text-gray-600">{user.email || '-'}</div>
      </td>
      <td className="px-6 py-3">
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium text-white ${roleBadge.class}`}>
          <RoleIcon size={12} />
          {roleBadge.text}
        </span>
      </td>
      <td className="px-6 py-3">
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${user.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
          {user.isActive ? 'Actif' : 'Inactif'}
        </span>
       </td>
      <td className="px-6 py-3">
        {user.isEmailValidated ? (
          <span className="inline-flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full text-xs">
            <ShieldCheck size={12} />
            Validé
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded-full text-xs">
            <ShieldAlert size={12} />
            En attente
          </span>
        )}
       </td>
      <td className="px-6 py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          <button 
            onClick={() => onView(user)} 
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" 
            title="Détails"
          >
            <Eye size={15} />
          </button>
          
          {needsAdminActivation && (
            <button 
              onClick={() => onActivate(userId)} 
              disabled={activatingUser === userId} 
              className="p-1.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 disabled:opacity-50 transition-colors"
              title="Valider le compte"
            >
              {activatingUser === userId ? 
                <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div> : 
                <ShieldCheck size={14} />
              }
            </button>
          )}
          
          {user.isActive && (
            <button 
              onClick={() => onToggleStatus(userId)} 
              disabled={togglingStatus === userId} 
              className="p-1.5 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors" 
              title="Désactiver"
            >
              {togglingStatus === userId ? 
                <div className="animate-spin rounded-full h-3 w-3 border-2 border-orange-600 border-t-transparent"></div> : 
                <PowerOff size={14} />
              }
            </button>
          )}
          
          {!user.isActive && !needsAdminActivation && (
            <button 
              onClick={() => onToggleStatus(userId)} 
              disabled={togglingStatus === userId} 
              className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" 
              title="Activer"
            >
              {togglingStatus === userId ? 
                <div className="animate-spin rounded-full h-3 w-3 border-2 border-green-600 border-t-transparent"></div> : 
                <Power size={14} />
              }
            </button>
          )}
          
          <button 
            onClick={() => onResetPassword(userId)} 
            disabled={resettingPassword === userId} 
            className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" 
            title="Réinitialiser MDP"
          >
            {resettingPassword === userId ? 
              <div className="animate-spin rounded-full h-3 w-3 border-2 border-amber-600 border-t-transparent"></div> : 
              <Key size={14} />
            }
          </button>
          
          <button 
            onClick={() => onDelete(userId)} 
            disabled={deletingUser === userId}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" 
            title="Supprimer"
          >
            {deletingUser === userId ? 
              <div className="animate-spin rounded-full h-3 w-3 border-2 border-red-600 border-t-transparent"></div> : 
              <Trash2 size={14} />
            }
          </button>
        </div>
      </td>
    </tr>
  );
};

// ✅ Composant carte mobile
const UserCardMobile = ({ user, isSelected, onSelect, currentAdmin, activatingUser, togglingStatus, resettingPassword, deletingUser, onActivate, onToggleStatus, onResetPassword, onDelete, onView }) => {
  const roleBadge = getRoleBadge(user.role);
  const RoleIcon = roleBadge.icon;
  const needsAdminActivation = user.isEmailValidated === true && user.isActive === false;
  const userId = user.id || user._id;

  const displayName = user.role === 'centre' 
    ? user.nomEtablissement 
    : `${user.prenom || ''} ${user.nom || ''}`.trim();

  return (
    <div className="p-4 space-y-3 border-b border-gray-100">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onSelect(userId)}
            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <UserAvatar user={user} size="lg" />
          <div>
            <p className="font-semibold text-gray-900">
              {displayName}
            </p>
            <code className="text-xs text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{user.matricule}</code>
          </div>
        </div>
        <button onClick={() => onView(user)} className="p-2 text-gray-400 hover:text-indigo-600">
          <Eye size={16} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <p className="text-xs text-gray-400">Email</p>
          <p className="text-gray-700 text-xs truncate">{user.email || '-'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-400">Rôle</p>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium text-white ${roleBadge.class}`}>
            <RoleIcon size={10} />
            {roleBadge.text}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${user.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
          {user.isActive ? 'Actif' : 'Inactif'}
        </span>
        {user.isEmailValidated ? (
          <span className="inline-flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full text-xs">
            <ShieldCheck size={12} />
            Email validé
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded-full text-xs">
            <ShieldAlert size={12} />
            En attente
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
        {needsAdminActivation && (
          <button 
            onClick={() => onActivate(userId)} 
            disabled={activatingUser === userId} 
            className="flex-1 px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-medium hover:bg-amber-600 disabled:opacity-50 flex items-center justify-center gap-1"
          >
            {activatingUser === userId ? 
              <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div> : 
              <ShieldCheck size={12} />
            }
            Valider
          </button>
        )}
        
        <button 
          onClick={() => onToggleStatus(userId)} 
          disabled={togglingStatus === userId} 
          className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 ${
            user.isActive ? 'bg-orange-50 text-orange-600 border border-orange-200' : 'bg-green-50 text-green-600 border border-green-200'
          }`}
        >
          {togglingStatus === userId ? 
            <div className="animate-spin rounded-full h-3 w-3 border-2 border-current border-t-transparent"></div> : 
            user.isActive ? <PowerOff size={12} /> : <Power size={12} />
          }
          {user.isActive ? 'Désactiver' : 'Activer'}
        </button>
        
        <button 
          onClick={() => onResetPassword(userId)} 
          disabled={resettingPassword === userId} 
          className="flex-1 px-3 py-1.5 bg-amber-50 text-amber-600 border border-amber-200 rounded-lg text-xs font-medium hover:bg-amber-100 disabled:opacity-50 flex items-center justify-center gap-1"
        >
          {resettingPassword === userId ? 
            <div className="animate-spin rounded-full h-3 w-3 border-2 border-amber-600 border-t-transparent"></div> : 
            <Key size={12} />
          }
          MDP
        </button>
        
        <button 
          onClick={() => onDelete(userId)} 
          disabled={deletingUser === userId}
          className="flex-1 px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-medium hover:bg-red-100 disabled:opacity-50 flex items-center justify-center gap-1"
        >
          {deletingUser === userId ? 
            <div className="animate-spin rounded-full h-3 w-3 border-2 border-red-600 border-t-transparent"></div> : 
            <Trash2 size={12} />
          }
          Supprimer
        </button>
      </div>
    </div>
  );
};

// Modal détails utilisateur
const UserDetailsModal = ({ user, currentAdmin, activatingUser, onClose, onActivate, onResetPassword }) => {
  const needsAdminActivation = user.isEmailValidated && !user.isActive;
  const userId = user.id || user._id;

  const displayName = user.role === 'centre' 
    ? user.nomEtablissement 
    : `${user.prenom || ''} ${user.nom || ''}`.trim();

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-5">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <UserAvatar user={user} size="xl" />
              <div>
                <h3 className="text-xl font-bold">{displayName}</h3>
                <p className="text-indigo-100 text-sm">{user.matricule}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto max-h-[60vh]">
          {user.role === 'centre' && user.nomEtablissement && (
            <InfoRow label="Nom Établissement" value={user.nomEtablissement} />
          )}
          <InfoRow label="Email" value={user.email || '-'} />
          <InfoRow label="Téléphone" value={user.telephone || '-'} />
          <InfoRow label="Rôle" value={user.role === 'admin' ? 'Administrateur' : user.role === 'formateur' ? 'Formateur' : user.role === 'centre' ? 'Centre de Formation' : 'Apprenant'} />
          <InfoRow label="Statut" value={user.isActive ? 'Actif' : 'Inactif'} />
          <InfoRow label="Validation email" value={user.isEmailValidated ? '✅ Validé' : '⏳ En attente'} valueClass={user.isEmailValidated ? 'text-green-600' : 'text-amber-600'} />
          <InfoRow label="Date inscription" value={user.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR') : '-'} />
          <InfoRow label="Dernière connexion" value={user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('fr-FR') : 'Jamais'} />
        </div>

        <div className="p-5 pt-0 flex gap-3">
          {needsAdminActivation && (
            <button onClick={() => { onActivate(userId); onClose(); }} className="flex-1 px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 flex items-center justify-center gap-2 text-sm font-medium">
              <ShieldCheck size={16} /> Valider le compte
            </button>
          )}
          <button onClick={() => { onResetPassword(userId); onClose(); }} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-medium">
            Réinitialiser MDP
          </button>
        </div>
      </div>
    </div>
  );
};

const InfoRow = ({ label, value, valueClass = 'text-gray-800' }) => (
  <div>
    <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
    <p className={`text-sm font-medium ${valueClass}`}>{value}</p>
  </div>
);

export default UsersManagement;