// frontend/src/pages/ApprenantPlanning.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Calendar,
  ChevronLeft,
  Clock,
  MapPin,
  ChevronRight,
  Loader2,
  Play,
  BookOpen,
} from "lucide-react";

const ApprenantPlanning = () => {
  const navigate = useNavigate();
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [formations, setFormations] = useState([]);

  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const getAuthToken = () => localStorage.getItem("token");

  // Récupérer l'utilisateur
  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Erreur:", error);
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);

  // Récupérer les formations de l'apprenant
  useEffect(() => {
    if (currentUser) {
      fetchUserFormations();
    }
  }, [currentUser]);

  // Mettre à jour les événements quand la semaine change
  useEffect(() => {
    if (formations.length > 0) {
      generateEventsForWeek();
    }
  }, [formations, currentWeek]);

  const fetchUserFormations = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      const userId = currentUser?.id || currentUser?._id;

      if (!token || !userId) {
        console.log("Token ou userId manquant");
        setLoading(false);
        return;
      }

      // Récupérer les affectations de l'apprenant
      const affectationsResponse = await axios.get(`${API_URL}/affectations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (affectationsResponse.data.success) {
        // Filtrer les affectations de l'apprenant
        const userAffectations = affectationsResponse.data.data.filter(
          (affectation) =>
            affectation.userId === userId &&
            affectation.userType === "apprenants",
        );

        if (userAffectations.length === 0) {
          setFormations([]);
          setLoading(false);
          return;
        }

        // Récupérer les détails des formations
        const formationIds = userAffectations.map((a) => a.formationId);
        const formationsPromises = formationIds.map(async (id) => {
          try {
            const response = await axios.get(`${API_URL}/formations/${id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            return response.data.success ? response.data.data : null;
          } catch (err) {
            console.error(`Erreur chargement formation ${id}:`, err);
            return null;
          }
        });

        const formationsData = await Promise.all(formationsPromises);
        const validFormations = formationsData.filter((f) => f !== null);

        console.log("Formations chargées:", validFormations);
        setFormations(validFormations);
      }
    } catch (error) {
      console.error("Erreur chargement formations:", error);
    } finally {
      setLoading(false);
    }
  };

  // Générer les événements pour la semaine courante
  const generateEventsForWeek = () => {
    const eventsList = [];
    const startOfWeek = getStartOfWeek(currentWeek);
    const endOfWeek = getEndOfWeek(currentWeek);

    formations.forEach((formation) => {
      // Vérifier si la formation a une date de début
      if (formation.dateDebut) {
        const formationDate = new Date(formation.dateDebut);

        // Vérifier si la formation commence cette semaine
        if (formationDate >= startOfWeek && formationDate <= endOfWeek) {
          const dayIndex = formationDate.getDay(); // 0 = Dimanche
          const dayKeys = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];

          // Ne garder que du Dimanche au Jeudi (0-4)
          if (dayIndex >= 0 && dayIndex <= 4) {
            // Déterminer l'horaire (par défaut 09:00 - 16:00)
            const horaire = formation.horaire || "09:00 - 16:00";

            eventsList.push({
              id: formation._id,
              formationId: formation._id,
              dayKey: dayKeys[dayIndex],
              date: formationDate,
              time: horaire,
              title: formation.titre,
              description: formation.description,
              location: formation.wilayas?.[0] || formation.lieu || "En ligne",
              duree: formation.duree,
              domaine: formation.domaine,
              statut: formation.statut,
            });
          }
        }
      }
    });

    // Trier les événements par date
    eventsList.sort((a, b) => a.date - b.date);

    console.log("Événements générés pour la semaine:", eventsList);
    setEvents(eventsList);
  };

  // Obtenir le début de la semaine (Lundi ou Dimanche)
  const getStartOfWeek = (date) => {
    const start = new Date(date);
    const day = start.getDay();
    // Si on commence le Dimanche (0)
    const diff = start.getDate() - day;
    return new Date(start.setDate(diff));
  };

  // Obtenir la fin de la semaine (Jeudi)
  const getEndOfWeek = (date) => {
    const start = getStartOfWeek(date);
    const end = new Date(start);
    end.setDate(start.getDate() + 4); // Jeudi
    end.setHours(23, 59, 59, 999);
    return end;
  };

  // Générer les jours de la semaine (DIMANCHE à JEUDI)
  const getWeekDays = (date) => {
    const start = getStartOfWeek(date);
    const weekDays = [];
    const dayKeys = ["dim", "lun", "mar", "mer", "jeu"];
    const dayNames = ["DIM.", "LUN.", "MAR.", "MER.", "JEU."];

    for (let i = 0; i < 5; i++) {
      const dayDate = new Date(start);
      dayDate.setDate(start.getDate() + i);
      dayDate.setHours(0, 0, 0, 0);

      weekDays.push({
        date: dayDate,
        dayKey: dayKeys[i],
        dayName: dayNames[i],
        dayFullName: dayDate.toLocaleDateString("fr-FR", { weekday: "long" }),
        dayNum: dayDate.getDate(),
        month: dayDate.toLocaleDateString("fr-FR", { month: "short" }),
        isToday: isToday(dayDate),
      });
    }
    return weekDays;
  };

  // Vérifier si une date est aujourd'hui
  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  // Naviguer entre les semaines
  const changeWeek = (direction) => {
    const newDate = new Date(currentWeek);
    newDate.setDate(currentWeek.getDate() + (direction === "prev" ? -7 : 7));
    setCurrentWeek(newDate);
  };

  // Revenir à la semaine actuelle
  const goToCurrentWeek = () => {
    setCurrentWeek(new Date());
  };

  // Sélectionner le jour
  const handleDaySelect = (day) => {
    setSelectedDay(day);
  };

  // Obtenir les événements pour le jour sélectionné
  const getEventsForDay = () => {
    if (!selectedDay) return [];
    return events.filter((event) => event.dayKey === selectedDay.dayKey);
  };

  // Formater la date
  const formatDate = (date) => {
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Formater l'heure
  const formatTime = (timeString) => {
    if (!timeString) return "Horaires flexibles";
    return timeString;
  };

  const weekDays = getWeekDays(currentWeek);
  const eventsForDay = getEventsForDay();
  const startOfWeek = getStartOfWeek(currentWeek);
  const endOfWeek = getEndOfWeek(currentWeek);

  // Sélectionner automatiquement le premier jour avec des événements ou aujourd'hui
  useEffect(() => {
    if (weekDays.length > 0 && !selectedDay) {
      // Chercher un jour avec des événements
      const dayWithEvents = weekDays.find((day) =>
        events.some((event) => event.dayKey === day.dayKey),
      );

      if (dayWithEvents) {
        setSelectedDay(dayWithEvents);
      } else {
        // Sinon, prendre aujourd'hui ou le premier jour
        const today = weekDays.find((day) => day.isToday);
        setSelectedDay(today || weekDays[0]);
      }
    }
  }, [weekDays, events]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2
          className="h-8 w-8 animate-spin"
          style={{ color: "#122E8E" }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/apprenant")}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-gray-800">
            Planning des formations
          </h1>
        </div>
      </div>

      <main className="p-6">
        {/* Navigation semaine */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => changeWeek("prev")}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={goToCurrentWeek}
              className="px-3 py-1 text-sm rounded-lg transition-colors"
              style={{ color: "#122E8E" }}
            >
              Cette semaine
            </button>
          </div>

          <h2 className="text-lg font-semibold text-gray-700">
            Semaine du{" "}
            {startOfWeek.toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
            })}
            {" au "}
            {endOfWeek.toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </h2>

          <button
            onClick={() => changeWeek("next")}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Jours de la semaine (Dimanche à Jeudi) */}
        <div className="grid grid-cols-5 gap-3 mb-6">
          {weekDays.map((day, idx) => {
            const hasEvents = events.some(
              (event) => event.dayKey === day.dayKey,
            );
            const isSelected = selectedDay?.dayKey === day.dayKey;

            return (
              <button
                key={idx}
                onClick={() => handleDaySelect(day)}
                className={`p-3 rounded-xl text-center transition-all ${
                  isSelected
                    ? "text-white shadow-md"
                    : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
                } ${hasEvents && !isSelected ? "border-l-4" : ""}`}
                style={isSelected ? { backgroundColor: "#122E8E" } : {}}
                {...(hasEvents && !isSelected
                  ? { style: { borderLeftColor: "#122E8E" } }
                  : {})}
              >
                <p className="text-xs font-semibold uppercase">{day.dayName}</p>
                <p
                  className={`text-2xl font-bold ${isSelected ? "text-white" : "text-gray-800"}`}
                >
                  {day.dayNum}
                </p>
                <p
                  className={`text-xs ${isSelected ? "text-white/80" : "text-gray-400"}`}
                >
                  {day.month}
                </p>
                {hasEvents && (
                  <div className="mt-1 flex justify-center">
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-white" : ""}`}
                      style={!isSelected ? { backgroundColor: "#122E8E" } : {}}
                    ></div>
                  </div>
                )}
                {day.isToday && !isSelected && (
                  <p className="text-[10px] mt-1" style={{ color: "#122E8E" }}>
                    Aujourd'hui
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Événements du jour sélectionné */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800 capitalize">
                  {selectedDay?.dayFullName}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {selectedDay?.date.toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
              {selectedDay?.isToday && (
                <span
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ backgroundColor: "#122E8E", color: "white" }}
                >
                  Aujourd'hui
                </span>
              )}
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {eventsForDay.length > 0 ? (
              eventsForDay.map((event, idx) => (
                <div
                  key={event.id || idx}
                  className="p-5 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {/* Heure */}
                    <div className="min-w-[120px]">
                      <div
                        className="flex items-center gap-2 text-sm font-medium"
                        style={{ color: "#122E8E" }}
                      >
                        <Clock size={16} />
                        <span>{formatTime(event.time)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                        <Calendar size={14} />
                        <span>{formatDate(event.date)}</span>
                      </div>
                    </div>

                    {/* Contenu */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span
                          className="text-xs px-2 py-1 rounded-full text-white font-medium"
                          style={{ backgroundColor: "#122E8E" }}
                        >
                          {event.domaine || "Formation"}
                        </span>
                        {event.duree && (
                          <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                            📅 {event.duree}
                          </span>
                        )}
                        {event.statut === "inactif" && (
                          <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-600">
                            Inactive
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-gray-800 text-lg mb-2">
                        {event.title}
                      </h3>

                      {event.description && (
                        <p className="text-sm text-gray-500 mb-3 line-clamp-2">
                          {event.description}
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <MapPin size={14} />
                          <span>{event.location}</span>
                        </div>
                      </div>
                    </div>

                    {/* Bouton d'action */}
                    <button
                      onClick={() =>
                        navigate(`/apprenant/formation/${event.formationId}`)
                      }
                      className="px-5 py-2.5 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-sm hover:shadow-md"
                      style={{ backgroundColor: "#122E8E" }}
                      disabled={event.statut === "inactif"}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = "#0e2368";
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = "#122E8E";
                      }}
                    >
                      <Play size={16} />
                      {event.statut === "inactif" ? "Indisponible" : "Accéder"}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  Aucune formation prévue
                </h3>
                <p className="text-gray-400 mb-4">
                  {selectedDay?.dayFullName} {selectedDay?.dayNum}{" "}
                  {selectedDay?.month}
                </p>
                <button
                  onClick={() => navigate("/apprenant/mes-formations")}
                  className="inline-flex items-center gap-2 px-4 py-2 text-white rounded-lg text-sm font-medium transition-colors"
                  style={{ backgroundColor: "#122E8E" }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = "#0e2368";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = "#122E8E";
                  }}
                >
                  <BookOpen size={16} />
                  Voir mes formations
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ApprenantPlanning;
