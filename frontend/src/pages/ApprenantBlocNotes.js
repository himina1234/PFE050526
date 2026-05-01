// frontend/src/pages/ApprenantBlocNotes.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Save,
  CheckCircle,
  AlertCircle,
  BookOpen,
  Calendar,
  Clock,
  CheckSquare,
  Square,
  ListTodo,
  Star,
  StarOff,
  Trash2,
  Plus,
  X,
  Search,
  FileText,
  HelpCircle,
  PenTool,
  Award,
  Flag,
  Circle,
  CircleCheck,
  Pin,
  PinOff,
  FolderOpen,
  Tag,
  SortAsc,
  SortDesc,
  Loader,
  Filter,
} from "lucide-react";

const ApprenantBlocNotes = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [stats, setStats] = useState(null);

  const noteTypes = [
    { id: "question", label: "Question", color: "blue", icon: HelpCircle },
    { id: "exercice", label: "Exercice", color: "green", icon: PenTool },
    { id: "resume", label: "Résumé", color: "purple", icon: FileText },
    { id: "important", label: "Important", color: "red", icon: Star },
    { id: "todo", label: "À faire", color: "orange", icon: CheckSquare },
  ];

  const [notes, setNotes] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    id: null,
    titre: "",
    contenu: "",
    type: "todo",
    importance: "moyenne",
    date: new Date().toISOString().split("T")[0],
    completed: false,
    pinned: false,
    tags: [],
    sousTaches: [],
    deadline: "",
    progression: 0,
  });

  const [newTag, setNewTag] = useState("");
  const [newSousTache, setNewSousTache] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");
    const token = localStorage.getItem("token");

    if (savedUser && token) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
      } catch (error) {
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    if (currentUser) {
      fetchNotes();
      fetchStats();
    }
  }, [currentUser, filterType, searchTerm]);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      let url = `http://localhost:5000/api/bloc-notes?`;
      if (filterType !== "all") {
        url += `type=${filterType}&`;
      }
      if (searchTerm) {
        url += `search=${encodeURIComponent(searchTerm)}&`;
      }

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          let fetchedNotes = data.data;

          fetchedNotes.sort((a, b) => {
            if (sortBy === "date") {
              return sortOrder === "desc"
                ? new Date(b.date) - new Date(a.date)
                : new Date(a.date) - new Date(b.date);
            }
            if (sortBy === "importance") {
              const importanceOrder = { haute: 3, moyenne: 2, basse: 1 };
              return sortOrder === "desc"
                ? importanceOrder[b.importance] - importanceOrder[a.importance]
                : importanceOrder[a.importance] - importanceOrder[b.importance];
            }
            return 0;
          });

          setNotes(fetchedNotes);
        }
      }
    } catch (error) {
      console.error("Erreur chargement notes:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://localhost:5000/api/bloc-notes/stats/summary",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setStats(data.data);
        }
      }
    } catch (error) {
      console.error("Erreur chargement stats:", error);
    }
  };

  const handleSaveNote = async () => {
    if (!formData.titre.trim()) {
      setMessage({ type: "error", text: "Veuillez ajouter un titre" });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    setSaving(true);
    const token = localStorage.getItem("token");

    try {
      const noteData = {
        titre: formData.titre,
        contenu: formData.contenu,
        type: formData.type,
        importance: formData.importance,
        date: formData.date,
        deadline: formData.deadline || null,
        completed: formData.completed,
        pinned: formData.pinned,
        tags: formData.tags,
        sousTaches: formData.sousTaches,
        progression: formData.progression,
      };

      let response;
      if (formData.id) {
        response = await fetch(
          `http://localhost:5000/api/bloc-notes/${formData.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(noteData),
          },
        );
      } else {
        response = await fetch("http://localhost:5000/api/bloc-notes", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(noteData),
        });
      }

      if (response.ok) {
        const data = await response.json();
        setMessage({ type: "success", text: data.message });
        resetForm();
        setShowForm(false);
        setIsEditing(false);
        fetchNotes();
        fetchStats();
      } else {
        const error = await response.json();
        setMessage({ type: "error", text: error.message });
      }
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
      setMessage({ type: "error", text: "Erreur de connexion" });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDeleteNote = async (id) => {
    if (window.confirm("Supprimer cette note ?")) {
      const token = localStorage.getItem("token");

      try {
        const response = await fetch(
          `http://localhost:5000/api/bloc-notes/${id}?permanent=true`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        if (response.ok) {
          setMessage({ type: "success", text: "Note supprimée" });
          fetchNotes();
          fetchStats();
        }
      } catch (error) {
        console.error("Erreur suppression:", error);
        setMessage({ type: "error", text: "Erreur lors de la suppression" });
      } finally {
        setTimeout(() => setMessage(null), 3000);
      }
    }
  };

  const toggleCompleted = async (id) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/api/bloc-notes/${id}/toggle-complete`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (response.ok) {
        fetchNotes();
        fetchStats();
      }
    } catch (error) {
      console.error("Erreur toggle complete:", error);
    }
  };

  const togglePinned = async (id) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/api/bloc-notes/${id}/toggle-pin`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (response.ok) {
        fetchNotes();
      }
    } catch (error) {
      console.error("Erreur toggle pin:", error);
    }
  };

  const toggleSousTache = async (noteId, subtaskId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://localhost:5000/api/bloc-notes/${noteId}/toggle-subtask/${subtaskId}`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (response.ok) {
        fetchNotes();
      }
    } catch (error) {
      console.error("Erreur toggle subtask:", error);
    }
  };

  const addSousTache = () => {
    if (!newSousTache.trim()) return;
    const newTache = {
      id: Date.now(),
      texte: newSousTache,
      completed: false,
    };
    setFormData({
      ...formData,
      sousTaches: [...formData.sousTaches, newTache],
    });
    setNewSousTache("");
  };

  const removeSousTache = (id) => {
    setFormData({
      ...formData,
      sousTaches: formData.sousTaches.filter((t) => t.id !== id),
    });
  };

  const addTag = () => {
    if (!newTag.trim()) return;
    if (formData.tags.includes(newTag.trim())) return;
    setFormData({ ...formData, tags: [...formData.tags, newTag.trim()] });
    setNewTag("");
  };

  const removeTag = (tag) => {
    setFormData({ ...formData, tags: formData.tags.filter((t) => t !== tag) });
  };

  const handleEditNote = (note) => {
    setFormData({
      id: note._id,
      titre: note.titre,
      contenu: note.contenu || "",
      type: note.type,
      importance: note.importance,
      date: note.date
        ? note.date.split("T")[0]
        : new Date().toISOString().split("T")[0],
      completed: note.completed,
      pinned: note.pinned,
      tags: note.tags || [],
      sousTaches: note.sousTaches || [],
      deadline: note.deadline ? note.deadline.split("T")[0] : "",
      progression: note.progression || 0,
    });
    setIsEditing(true);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      id: null,
      titre: "",
      contenu: "",
      type: "todo",
      importance: "moyenne",
      date: new Date().toISOString().split("T")[0],
      completed: false,
      pinned: false,
      tags: [],
      sousTaches: [],
      deadline: "",
      progression: 0,
    });
    setNewTag("");
    setNewSousTache("");
    setIsEditing(false);
  };

  const getImportanceColor = (importance) => {
    switch (importance) {
      case "haute":
        return "text-red-600 bg-red-100";
      case "moyenne":
        return "text-yellow-600 bg-yellow-100";
      case "basse":
        return "text-green-600 bg-green-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getImportanceLabel = (importance) => {
    switch (importance) {
      case "haute":
        return "Haute";
      case "moyenne":
        return "Moyenne";
      case "basse":
        return "Basse";
      default:
        return "Moyenne";
    }
  };

  const getTypeIcon = (type) => {
    const found = noteTypes.find((t) => t.id === type);
    if (found) {
      const Icon = found.icon;
      return <Icon size={16} />;
    }
    return <FileText size={16} />;
  };

  const getTypeLabel = (type) => {
    const found = noteTypes.find((t) => t.id === type);
    return found ? found.label : "Note";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="animate-spin h-8 w-8" style={{ color: "#122E8E" }} />
      </div>
    );
  }

  const pinnedNotes = notes.filter((n) => n.pinned);
  const otherNotes = notes.filter((n) => !n.pinned);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/apprenant")}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <BookOpen size={24} style={{ color: "#122E8E" }} />
                Mon Bloc-notes
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                Gérez vos notes, questions et exercices
              </p>
            </div>
          </div>

          {stats && (
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-500">Total: {stats.total}</span>
              <span className="text-green-600">
                Complétées: {stats.completed}
              </span>
              <span className="text-yellow-600">Épinglées: {stats.pinned}</span>
            </div>
          )}

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
              setIsEditing(false);
            }}
            className="px-4 py-2 text-white rounded-lg hover:opacity-90 transition-all flex items-center gap-2 shadow-sm"
            style={{ backgroundColor: "#122E8E" }}
          >
            <Plus size={18} />
            Nouvelle note
          </button>
        </div>
      </div>

      <main className="p-6 max-w-7xl mx-auto">
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${
              message.type === "success"
                ? "bg-green-50 text-green-700 border-l-4 border-green-500"
                : "bg-red-50 text-red-700 border-l-4 border-red-500"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            {message.text}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterType("all")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${
                  filterType === "all"
                    ? "text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                style={
                  filterType === "all" ? { backgroundColor: "#122E8E" } : {}
                }
              >
                <FolderOpen size={14} />
                Toutes
              </button>
              {noteTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setFilterType(type.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${
                    filterType === type.id
                      ? "text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                  style={
                    filterType === type.id ? { backgroundColor: "#122E8E" } : {}
                  }
                >
                  {type.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  style={{ focusRingColor: "#122E8E" }}
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none"
                style={{ focusRingColor: "#122E8E" }}
              >
                <option value="date">Trier par date</option>
                <option value="importance">Trier par importance</option>
              </select>

              <button
                onClick={() =>
                  setSortOrder(sortOrder === "desc" ? "asc" : "desc")
                }
                className="p-1.5 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {sortOrder === "desc" ? (
                  <SortDesc size={18} />
                ) : (
                  <SortAsc size={18} />
                )}
              </button>
            </div>
          </div>
        </div>

        {showForm && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowForm(false)}
          >
            <div
              className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="sticky top-0 p-4 text-white rounded-t-xl flex justify-between items-center"
                style={{ backgroundColor: "#122E8E" }}
              >
                <h3 className="font-bold text-lg">
                  {isEditing ? "Modifier la note" : "Nouvelle note"}
                </h3>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-1 hover:bg-white/20 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Titre *
                  </label>
                  <input
                    type="text"
                    value={formData.titre}
                    onChange={(e) =>
                      setFormData({ ...formData, titre: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                    style={{ focusRingColor: "#122E8E" }}
                    placeholder="Titre de la note"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                      style={{ focusRingColor: "#122E8E" }}
                    >
                      {noteTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Importance
                    </label>
                    <select
                      value={formData.importance}
                      onChange={(e) =>
                        setFormData({ ...formData, importance: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                      style={{ focusRingColor: "#122E8E" }}
                    >
                      <option value="haute">Haute</option>
                      <option value="moyenne">Moyenne</option>
                      <option value="basse">Basse</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) =>
                        setFormData({ ...formData, date: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                      style={{ focusRingColor: "#122E8E" }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Échéance
                    </label>
                    <input
                      type="date"
                      value={formData.deadline}
                      onChange={(e) =>
                        setFormData({ ...formData, deadline: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                      style={{ focusRingColor: "#122E8E" }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contenu
                  </label>
                  <textarea
                    value={formData.contenu}
                    onChange={(e) =>
                      setFormData({ ...formData, contenu: e.target.value })
                    }
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                    style={{ focusRingColor: "#122E8E" }}
                    placeholder="Détail de votre note..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sous-tâches
                  </label>
                  <div className="space-y-2">
                    {formData.sousTaches.map((tache) => (
                      <div key={tache.id} className="flex items-center gap-2">
                        <button
                          onClick={() => removeSousTache(tache.id)}
                          className="text-red-400 hover:text-red-600"
                        >
                          <X size={14} />
                        </button>
                        <span className="text-gray-700">{tache.texte}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <input
                      type="text"
                      value={newSousTache}
                      onChange={(e) => setNewSousTache(e.target.value)}
                      placeholder="Ajouter une sous-tâche..."
                      className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                      style={{ focusRingColor: "#122E8E" }}
                      onKeyPress={(e) => e.key === "Enter" && addSousTache()}
                    />
                    <button
                      onClick={addSousTache}
                      className="px-3 py-1.5 bg-gray-600 text-white rounded-lg text-sm hover:bg-gray-700"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                      >
                        <Tag size={12} />
                        {tag}
                        <button
                          onClick={() => removeTag(tag)}
                          className="hover:text-gray-900"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      placeholder="Ajouter un tag..."
                      className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2"
                      style={{ focusRingColor: "#122E8E" }}
                      onKeyPress={(e) => e.key === "Enter" && addTag()}
                    />
                    <button
                      onClick={addTag}
                      className="px-3 py-1.5 bg-gray-600 text-white rounded-lg text-sm hover:bg-gray-700"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Progression: {formData.progression}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.progression}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        progression: parseInt(e.target.value),
                      })
                    }
                    className="w-full"
                    style={{ accentColor: "#122E8E" }}
                  />
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.pinned}
                      onChange={(e) =>
                        setFormData({ ...formData, pinned: e.target.checked })
                      }
                      className="rounded"
                      style={{ accentColor: "#122E8E" }}
                    />
                    <span className="text-sm text-gray-700">
                      Épingler la note
                    </span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.completed}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          completed: e.target.checked,
                        })
                      }
                      className="rounded"
                      style={{ accentColor: "#122E8E" }}
                    />
                    <span className="text-sm text-gray-700">
                      Marquer comme complété
                    </span>
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowForm(false)}
                    className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleSaveNote}
                    disabled={saving}
                    className="flex-1 py-2 text-white rounded-lg hover:opacity-90 transition-colors flex items-center justify-center gap-2"
                    style={{ backgroundColor: "#122E8E" }}
                  >
                    {saving ? (
                      <Loader className="animate-spin h-5 w-5" />
                    ) : (
                      <>
                        <Save size={18} />
                        {isEditing ? "Mettre à jour" : "Ajouter"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {pinnedNotes.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Pin size={18} style={{ color: "#122E8E" }} />
                Notes épinglées ({pinnedNotes.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {pinnedNotes.map((note) => (
                  <NoteCard
                    key={note._id}
                    note={note}
                    onEdit={() => handleEditNote(note)}
                    onDelete={() => handleDeleteNote(note._id)}
                    onToggleComplete={() => toggleCompleted(note._id)}
                    onTogglePin={() => togglePinned(note._id)}
                    onToggleSousTache={(subtaskId) =>
                      toggleSousTache(note._id, subtaskId)
                    }
                    getTypeIcon={getTypeIcon}
                    getTypeLabel={getTypeLabel}
                    getImportanceColor={getImportanceColor}
                    getImportanceLabel={getImportanceLabel}
                  />
                ))}
              </div>
            </div>
          )}

          {otherNotes.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <FolderOpen size={18} className="text-gray-500" />
                Toutes les notes ({otherNotes.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {otherNotes.map((note) => (
                  <NoteCard
                    key={note._id}
                    note={note}
                    onEdit={() => handleEditNote(note)}
                    onDelete={() => handleDeleteNote(note._id)}
                    onToggleComplete={() => toggleCompleted(note._id)}
                    onTogglePin={() => togglePinned(note._id)}
                    onToggleSousTache={(subtaskId) =>
                      toggleSousTache(note._id, subtaskId)
                    }
                    getTypeIcon={getTypeIcon}
                    getTypeLabel={getTypeLabel}
                    getImportanceColor={getImportanceColor}
                    getImportanceLabel={getImportanceLabel}
                  />
                ))}
              </div>
            </div>
          )}

          {notes.length === 0 && (
            <div className="text-center py-16 bg-white rounded-xl">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-400">Aucune note trouvée</p>
              <button
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
                className="mt-4 px-4 py-2 text-white rounded-lg inline-flex items-center gap-2 hover:opacity-90"
                style={{ backgroundColor: "#122E8E" }}
              >
                <Plus size={16} />
                Créer ma première note
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const NoteCard = ({
  note,
  onEdit,
  onDelete,
  onToggleComplete,
  onTogglePin,
  onToggleSousTache,
  getTypeIcon,
  getTypeLabel,
  getImportanceColor,
  getImportanceLabel,
}) => {
  const [expanded, setExpanded] = useState(false);

  const noteTypeColors = {
    question: "border-blue-200 bg-blue-50",
    exercice: "border-green-200 bg-green-50",
    resume: "border-purple-200 bg-purple-50",
    important: "border-red-200 bg-red-50",
    todo: "border-orange-200 bg-orange-50",
  };

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border-l-4 overflow-hidden hover:shadow-md transition-all ${noteTypeColors[note.type] || "border-gray-200"}`}
    >
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 ${getImportanceColor(note.importance)}`}
            >
              {getImportanceLabel(note.importance)}
            </span>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Calendar size={12} />
              {new Date(note.date).toLocaleDateString()}
            </span>
            {note.deadline && (
              <span className="text-xs text-orange-600 flex items-center gap-1">
                <Clock size={12} />
                Échéance: {new Date(note.deadline).toLocaleDateString()}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onTogglePin}
              className="p-1 text-gray-400 hover:text-yellow-500 transition-colors"
            >
              {note.pinned ? <Pin size={14} /> : <PinOff size={14} />}
            </button>
            <button
              onClick={onEdit}
              className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
            >
              <PenTool size={14} />
            </button>
            <button
              onClick={onDelete}
              className="p-1 text-gray-400 hover:text-red-600 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        <div className="flex items-start gap-2 mb-2">
          <button onClick={onToggleComplete} className="mt-0.5">
            {note.completed ? (
              <CheckCircle size={18} className="text-green-500" />
            ) : (
              <Square size={18} className="text-gray-400" />
            )}
          </button>
          <div className="flex-1">
            <h3
              className={`font-semibold text-gray-800 ${note.completed ? "line-through text-gray-400" : ""}`}
            >
              {note.titre}
            </h3>
            <div className="flex items-center gap-1 mt-1">
              {getTypeIcon(note.type)}
              <span className="text-xs text-gray-500">
                {getTypeLabel(note.type)}
              </span>
            </div>
          </div>
        </div>

        {note.contenu && (
          <div className="ml-6 mb-3">
            <p
              className={`text-sm text-gray-600 ${!expanded && "line-clamp-2"}`}
            >
              {note.contenu}
            </p>
            {note.contenu.length > 100 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="text-xs mt-1"
                style={{ color: "#122E8E" }}
              >
                {expanded ? "Voir moins" : "Voir plus"}
              </button>
            )}
          </div>
        )}

        {note.tags && note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 ml-6 mb-3">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {note.sousTaches && note.sousTaches.length > 0 && (
          <div className="ml-6 space-y-1 mt-2">
            <p className="text-xs font-medium text-gray-500 mb-1">Checklist:</p>
            {note.sousTaches.map((tache) => (
              <div key={tache.id} className="flex items-center gap-2 text-sm">
                <button onClick={() => onToggleSousTache(tache.id)}>
                  {tache.completed ? (
                    <CheckCircle size={14} className="text-green-500" />
                  ) : (
                    <Circle size={14} className="text-gray-400" />
                  )}
                </button>
                <span
                  className={
                    tache.completed
                      ? "line-through text-gray-400"
                      : "text-gray-600"
                  }
                >
                  {tache.texte}
                </span>
              </div>
            ))}
          </div>
        )}

        {note.progression > 0 && (
          <div className="ml-6 mt-3">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progression</span>
              <span>{note.progression}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className="h-1.5 rounded-full"
                style={{
                  backgroundColor: "#122E8E",
                  width: `${note.progression}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApprenantBlocNotes;
