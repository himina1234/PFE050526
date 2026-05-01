// pages/MesFormations.js - Version corrigée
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
} from "lucide-react";

const MesFormations = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [formations, setFormations] = useState([]);
  const [filteredFormations, setFilteredFormations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [apprenantsCount, setApprenantsCount] = useState({});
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

  // Compter les apprenants affectés à chaque formation
  const countApprenantsByFormation = async (token, formationIds) => {
    try {
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (affectationsResponse.data.success) {
        // Filtrer uniquement les affectations des apprenants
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

  // Récupérer les formations affectées au formateur
  const fetchFormationsByAffectations = async () => {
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

      console.log(
        "📊 Toutes les affectations:",
        affectationsResponse.data.data,
      );

      if (affectationsResponse.data.success) {
        // 2. Filtrer les affectations du formateur connecté
        // Essayer plusieurs types possibles
        const userAffectations = affectationsResponse.data.data.filter(
          (affectation) => {
            const match = affectation.userId === userId;
            console.log(
              `Affectation: ${affectation.userId} === ${userId}? ${match}`,
            );
            return match;
          },
        );

        console.log(
          "✅ Affectations trouvées pour le formateur:",
          userAffectations.length,
        );
        console.log("Détails:", userAffectations);

        if (userAffectations.length === 0) {
          console.log("⚠️ Aucune affectation trouvée pour ce formateur");
          setFormations([]);
          setFilteredFormations([]);
          setIsLoading(false);
          return;
        }

        // 3. Récupérer les détails des formations
        const formationsResponse = await axios.get(`${API_URL}/formations`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (formationsResponse.data.success) {
          const allFormations = formationsResponse.data.data;
          console.log("📚 Toutes les formations:", allFormations.length);

          // 4. Filtrer les formations qui sont dans les affectations
          const formationIds = userAffectations.map((a) => a.formationId);
          console.log("IDs des formations recherchées:", formationIds);

          const userFormations = allFormations.filter((formation) =>
            formationIds.includes(formation._id),
          );

          console.log(
            "✅ Formations affectées trouvées:",
            userFormations.length,
          );
          setFormations(userFormations);
          setFilteredFormations(userFormations);

          // 5. Compter les apprenants pour ces formations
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
      fetchFormationsByAffectations();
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
        <p className="text-gray-500">
          Voici les formations qui vous ont été affectées par l'administrateur
        </p>
      </div>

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

      {filteredFormations.length > 0 ? (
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
                    className="flex-1 py-2 bg-[#0055a2] text-white rounded-lg font-medium text-sm hover:bg-[#003d7a] transition-colors flex items-center justify-center gap-2"
                  >
                    <Eye size={16} />
                    Gérer le contenu
                  </button>
                  <button className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium text-sm hover:bg-yellow-500 hover:text-white transition-colors flex items-center justify-center gap-2">
                    <MessageCircle size={16} />
                    Contacter
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-2xl">
          <BookOpen className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-500">Aucune formation affectée</p>
          <p className="text-sm text-gray-400 mt-2">
            L'administrateur n'a pas encore affecté de formations à votre compte
          </p>
        </div>
      )}
    </div>
  );
};

export default MesFormations;
