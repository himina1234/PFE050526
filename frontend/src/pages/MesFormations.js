// pages/MesFormations.js - Version avec service et ses formations (sans bouton Évaluations)
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  BookOpen,
  Users,
  Calendar,
  Clock,
  Search,
  Eye,
  CheckCircle,
  Clock as ClockIcon,
  MessageCircle,
  Power,
  UserCheck,
  Building2,
  Mail,
  CreditCard,
  Shield,
  FileText,
  Laptop,
} from "lucide-react";

const MesFormations = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [formations, setFormations] = useState([]);
  const [filteredFormations, setFilteredFormations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [apprenantsCount, setApprenantsCount] = useState({});
  const [userService, setUserService] = useState(null);
  const [serviceIcon, setServiceIcon] = useState(null);
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");

  // Récupérer l'utilisateur connecté
  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (!savedUser) {
      navigate("/login");
      return;
    }
    setCurrentUser(JSON.parse(savedUser));
  }, [navigate]);

  // Icônes pour les services
  const getServiceIconComponent = (serviceNom) => {
    switch (serviceNom) {
      case "RH & Moyens Généraux":
        return <UserCheck size={24} className="text-blue-500" />;
      case "Exploitation des Services Postaux":
        return <Mail size={24} className="text-green-500" />;
      case "Services Monétiques & Financiers":
        return <CreditCard size={24} className="text-purple-500" />;
      case "Informatique":
        return <Laptop size={24} className="text-cyan-500" />;
      case "Budget & Comptabilité":
        return <FileText size={24} className="text-orange-500" />;
      case "Inspection":
        return <Shield size={24} className="text-red-500" />;
      default:
        return <Building2 size={24} className="text-gray-500" />;
    }
  };

  // Compter les apprenants affectés à chaque formation
  const countApprenantsByFormation = async (token, formationIds) => {
    try {
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (affectationsResponse.data.success) {
        const apprenantsAffectations = affectationsResponse.data.data.filter(
          (affectation) => affectation.userType === "apprenants",
        );

        const countMap = {};
        formationIds.forEach((id) => {
          countMap[id] = apprenantsAffectations.filter(
            (a) => a.formationId === id,
          ).length;
        });

        setApprenantsCount(countMap);
      }
    } catch (error) {
      console.error("❌ Erreur comptage apprenants:", error);
    }
  };

  // Récupérer le service du formateur et ses formations
  const fetchFormateurService = async () => {
    try {
      const token = getAuthToken();
      if (!token) {
        console.log("❌ Pas de token");
        setIsLoading(false);
        return;
      }

      const userId = currentUser?._id || currentUser?.id;
      console.log("📡 Chargement pour le formateur ID:", userId);

      // 1. Récupérer toutes les affectations
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (affectationsResponse.data.success) {
        // 2. Trouver l'affectation du formateur (son service)
        const formateurAffectation = affectationsResponse.data.data.find(
          (affectation) => {
            const matchUserId = affectation.userId === userId;
            const matchType = affectation.userType === "formateurs-ap";
            return matchUserId && matchType;
          },
        );

        if (!formateurAffectation) {
          console.log("⚠️ Aucun service affecté à ce formateur");
          setUserService(null);
          setFormations([]);
          setFilteredFormations([]);
          setIsLoading(false);
          return;
        }

        const serviceName =
          formateurAffectation.serviceNom || formateurAffectation.serviceId;
        console.log(`✅ Service du formateur: ${serviceName}`);
        setUserService(serviceName);
        setServiceIcon(getServiceIconComponent(serviceName));

        // 3. Récupérer toutes les formations
        const formationsResponse = await axios.get(`${API_URL}/formations`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (formationsResponse.data.success) {
          const allFormations = formationsResponse.data.data;

          // 4. Filtrer les formations du service
          const serviceFormations = allFormations.filter(
            (formation) =>
              formation.domaine === serviceName && formation.statut === "actif",
          );

          console.log(
            `📚 ${serviceFormations.length} formations trouvées pour le service ${serviceName}`,
          );
          setFormations(serviceFormations);
          setFilteredFormations(serviceFormations);

          // 5. Compter les apprenants pour ces formations
          const formationIds = serviceFormations.map((f) => f._id);
          if (formationIds.length > 0) {
            await countApprenantsByFormation(token, formationIds);
          }
        }
      }
    } catch (error) {
      console.error("❌ Erreur chargement:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser && currentUser.role === "formateur") {
      fetchFormateurService();
    } else if (currentUser) {
      setIsLoading(false);
    }
  }, [currentUser]);

  // Filtrer les formations par recherche
  useEffect(() => {
    const filtered = formations.filter(
      (formation) =>
        formation.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        formation.domaine?.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    setFilteredFormations(filtered);
  }, [searchTerm, formations]);

  // Fonction pour le statut
  const getStatutBadge = (formation) => {
    if (formation.statut === "inactif") {
      return (
        <span className="px-2 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-medium flex items-center gap-1">
          <Power size={12} /> Inactif
        </span>
      );
    }

    if (formation.dateDebut) {
      const now = new Date();
      const dateDebut = new Date(formation.dateDebut);

      let dateFin = null;
      if (formation.duree) {
        const dureeMatch = formation.duree.match(/(\d+)/);
        if (dureeMatch) {
          const mois = parseInt(dureeMatch[1]);
          dateFin = new Date(dateDebut);
          dateFin.setMonth(dateFin.getMonth() + mois);
        }
      }

      if (dateDebut > now) {
        return (
          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium flex items-center gap-1">
            <Clock size={12} /> À venir
          </span>
        );
      } else if (dateFin && dateFin < now) {
        return (
          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium flex items-center gap-1">
            <CheckCircle size={12} /> Terminé
          </span>
        );
      }
    }

    return (
      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1">
        <ClockIcon size={12} /> Actif
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#0055a2]"></div>
      </div>
    );
  }

  if (currentUser?.role !== "formateur") {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center">
          <UserCheck size={64} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">
            Accès non autorisé
          </h2>
          <p className="text-gray-500">
            Cette page est réservée aux formateurs.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Mes Formations
        </h1>
        <p className="text-gray-500">Gérez les formations de votre service</p>
      </div>

      {/* Carte du service du formateur */}
      {userService ? (
        <div className="mb-8 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-6 border border-indigo-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-xl shadow-sm">
              {serviceIcon}
            </div>
            <div className="flex-1">
              <p className="text-sm text-indigo-600 font-medium">Mon service</p>
              <h2 className="text-2xl font-bold text-gray-800">
                {userService}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {formations.length} formation{formations.length > 1 ? "s" : ""}{" "}
                à gérer
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-indigo-600">
                {formations.filter((f) => f.statut === "actif").length}
              </div>
              <p className="text-xs text-gray-500">Formations actives</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-8 bg-yellow-50 rounded-xl p-6 border border-yellow-200 text-center">
          <Building2 className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-gray-800">
            Aucun service affecté
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Vous n'êtes pas encore affecté à un service. Veuillez contacter
            votre administrateur.
          </p>
        </div>
      )}

      {/* Barre de recherche - uniquement si des formations existent */}
      {userService && formations.length > 0 && (
        <div className="mb-6">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Rechercher une formation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-96 pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0055a2]"
            />
          </div>
        </div>
      )}

      {/* Liste des formations */}
      {userService && filteredFormations.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredFormations.map((formation) => (
            <div
              key={formation._id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all"
            >
              <div className="relative h-40 overflow-hidden bg-gradient-to-r from-[#0055a2] to-[#0077e6]">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="absolute top-4 right-4">
                  {getStatutBadge(formation)}
                </div>
                <div className="absolute bottom-4 left-4">
                  <span className="inline-block px-2 py-1 bg-white/20 backdrop-blur-sm rounded-lg text-xs text-white font-medium">
                    {formation.domaine}
                  </span>
                </div>
                <div className="absolute bottom-4 right-4">
                  <span className="inline-block px-2 py-1 bg-white/20 backdrop-blur-sm rounded-lg text-xs text-white font-medium">
                    {formation.duree}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {formation.titre}
                </h3>
                <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                  {formation.description}
                </p>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar size={16} />
                    <span>
                      Début:{" "}
                      {formation.dateDebut
                        ? new Date(formation.dateDebut).toLocaleDateString(
                            "fr-FR",
                          )
                        : "Non défini"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Users size={16} />
                    <span>
                      {apprenantsCount[formation._id] || 0} apprenant(s)
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() =>
                      navigate(`/formations/${formation._id}/contenu`)
                    }
                    className="w-full py-2 bg-[#0055a2] text-white rounded-lg font-medium text-sm hover:bg-[#003d7a] transition-colors flex items-center justify-center gap-2"
                  >
                    <Eye size={16} />
                    Gérer le contenu
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : userService && filteredFormations.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl">
          <BookOpen className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500">Aucune formation trouvée</p>
          {searchTerm && (
            <p className="text-sm text-gray-400 mt-2">
              Aucune formation ne correspond à "{searchTerm}"
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default MesFormations;
