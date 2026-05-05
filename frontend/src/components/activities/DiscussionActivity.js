// src/components/activities/DiscussionActivity.js
import React, { useState } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const DiscussionActivity = ({ activity, formationId }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/formations/${formationId}/activites/${activity._id}/messages`,
        { message: newMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages([...messages, response.data.data]);
      setNewMessage('');
    } catch (error) {
      console.error("Erreur envoi message:", error);
    }
  };

  return (
    <div className="space-y-3">
      <div className="bg-white rounded-lg border h-80 overflow-y-auto p-3">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-20">
            <MessageCircle size={32} className="mx-auto mb-2 text-gray-300" />
            <p>Aucun message pour le moment</p>
            <p className="text-sm mt-1">Soyez le premier à écrire !</p>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={idx} className="mb-3 p-2 bg-gray-50 rounded-lg">
              <p className="text-sm">{msg.message}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(msg.createdAt).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>
      
      <div className="flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Écrire un message..."
          className="flex-1 p-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <button 
          onClick={sendMessage} 
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
        >
          <Send size={16} /> Envoyer
        </button>
      </div>
    </div>
  );
};

export default DiscussionActivity;