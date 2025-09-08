import React, { useEffect } from 'react';
import { Check, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { NotificationState } from '../types/Playlist';

interface NotificationProps {
  notification: NotificationState;
  onClose: (id: string) => void;
  autoClose?: boolean;
  duration?: number;
}

const Notification: React.FC<NotificationProps> = ({ 
  notification, 
  onClose, 
  autoClose = true, 
  duration = 5000 
}) => {
  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        onClose(notification.id);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [notification.id, onClose, autoClose, duration]);

  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return <Check size={18} />;
      case 'error':
        return <AlertCircle size={18} />;
      case 'warning':
        return <AlertTriangle size={18} />;
      case 'info':
        return <Info size={18} />;
      default:
        return <Info size={18} />;
    }
  };

  const getStyles = () => {
    switch (notification.type) {
      case 'success':
        return 'bg-green-500 text-white';
      case 'error':
        return 'bg-red-500 text-white';
      case 'warning':
        return 'bg-orange-500 text-white';
      case 'info':
        return 'bg-blue-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className={`
      fixed top-4 right-4 z-50 px-6 py-4 rounded-lg shadow-lg transition-all duration-300 transform
      ${getStyles()} max-w-sm animate-in slide-in-from-right-full
    `}>
      <div className="flex items-center justify-between space-x-3">
        <div className="flex items-center space-x-2 flex-1">
          {getIcon()}
          <span className="font-medium">{notification.message}</span>
        </div>
        <button
          onClick={() => onClose(notification.id)}
          className="text-white/80 hover:text-white transition-colors duration-200"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default Notification;