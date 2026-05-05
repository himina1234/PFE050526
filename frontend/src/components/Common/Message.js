import React from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';

const Message = ({ type, message }) => {
  if (!message) return null;
  
  const isSuccess = type === 'success';
  const bgColor = isSuccess ? 'bg-green-50' : 'bg-red-50';
  const borderColor = isSuccess ? 'border-green-200' : 'border-red-200';
  const textColor = isSuccess ? 'text-green-800' : 'text-red-800';
  const Icon = isSuccess ? CheckCircle : AlertCircle;
  
  return (
    <div className={`mb-4 p-3 ${bgColor} border ${borderColor} rounded-lg ${textColor} text-sm`}>
      <Icon size={16} className="inline mr-2" />
      {message}
    </div>
  );
};

export default Message;