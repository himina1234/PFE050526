import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Mic, Square, Play, Pause, Trash2, Upload, Loader2, X } from 'lucide-react';
import { API_URL, getAuthToken } from '../../services/api';

const VoiceRecorder = ({ onSave, onCancel, maxDuration = 120 }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);
  const timerRef = useRef(null);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudioBlob(audioBlob);
        setAudioUrl(audioUrl);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      
      let seconds = 0;
      timerRef.current = setInterval(() => {
        seconds++;
        setRecordingTime(seconds);
        if (seconds >= maxDuration) {
          stopRecording();
        }
      }, 1000);
      
    } catch (error) {
      console.error("Erreur microphone:", error);
      setError("Impossible d'accéder au microphone. Vérifiez les permissions.");
      setTimeout(() => setError(null), 3000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const playRecording = () => {
    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      audioRef.current.onended = () => setIsPlaying(false);
    }
  };

  const pauseRecording = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const deleteRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
  };

  const uploadRecording = async () => {
    if (!audioBlob) return;
    
    setUploading(true);
    setError(null);
    
    try {
      const token = getAuthToken();
      const formData = new FormData();
      formData.append("audio", audioBlob, `recording-${Date.now()}.webm`);
      formData.append("duration", recordingTime);
      
      // URL CORRECTE avec /contenu
      const response = await axios.post(`${API_URL}/contenu/upload-audio`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        onSave(response.data.url, recordingTime);
      } else {
        setError(response.data.message || "Erreur lors de l'upload");
      }
    } catch (error) {
      console.error("Erreur upload:", error);
      setError(error.response?.data?.message || "Erreur lors de l'upload audio");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white">Enregistrement vocal</h3>
            <button onClick={onCancel} className="text-white hover:text-gray-200">
              <X size={20} />
            </button>
          </div>
        </div>
        
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}
          
          {!audioUrl ? (
            <div className="text-center py-8">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center mx-auto hover:bg-red-600 transition shadow-lg"
                >
                  <Mic size={40} className="text-white" />
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="w-24 h-24 bg-gray-500 rounded-full flex items-center justify-center mx-auto hover:bg-gray-600 transition shadow-lg"
                >
                  <Square size={40} className="text-white" />
                </button>
              )}
              <p className="text-sm text-gray-500 mt-4">
                {!isRecording ? "Cliquez pour enregistrer" : "Cliquez pour arrêter"}
              </p>
              {isRecording && (
                <p className="text-lg font-mono text-red-500 mt-2">{formatTime(recordingTime)}</p>
              )}
              <p className="text-xs text-gray-400 mt-2">Maximum {maxDuration} secondes</p>
            </div>
          ) : (
            <div className="space-y-4">
              <audio ref={audioRef} src={audioUrl} className="hidden" />
              
              <div className="bg-gray-100 rounded-xl p-4">
                <div className="flex items-center justify-center gap-6">
                  {!isPlaying ? (
                    <button
                      onClick={playRecording}
                      className="w-14 h-14 bg-[#0055a2] rounded-full flex items-center justify-center hover:bg-[#004080] transition"
                    >
                      <Play size={24} className="text-white ml-1" />
                    </button>
                  ) : (
                    <button
                      onClick={pauseRecording}
                      className="w-14 h-14 bg-[#0055a2] rounded-full flex items-center justify-center hover:bg-[#004080] transition"
                    >
                      <Pause size={24} className="text-white" />
                    </button>
                  )}
                  
                  <div className="flex-1">
                    <div className="h-2 bg-gray-300 rounded-full overflow-hidden">
                      <div className="h-full bg-[#0055a2] rounded-full animate-pulse" style={{ width: '100%' }} />
                    </div>
                  </div>
                  
                  <span className="text-sm text-gray-500">{formatTime(recordingTime)}</span>
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={deleteRecording}
                  className="flex-1 py-2.5 border border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition"
                >
                  <Trash2 size={16} className="inline mr-1" /> Refaire
                </button>
                <button
                  onClick={uploadRecording}
                  disabled={uploading}
                  className="flex-1 py-2.5 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  {uploading ? "Envoi..." : "Utiliser"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoiceRecorder;