import React, { useEffect, useState } from 'react';
import { Bell, Check, Info, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import api from '../services/api';

const NotificationItem = ({ notification, onMarkRead }) => {
  const icons = {
    'info': Info,
    'warning': AlertTriangle,
    'success': CheckCircle2,
    'error': XCircle,
  };

  const colors = {
    'info': 'text-blue-600 bg-blue-50',
    'warning': 'text-amber-600 bg-amber-50',
    'success': 'text-emerald-600 bg-emerald-50',
    'error': 'text-rose-600 bg-rose-50',
  };

  const Icon = icons[notification.type] || Info;

  return (
    <div className={`p-4 rounded-xl border transition-colors ${notification.read ? 'bg-white border-slate-100' : 'bg-primary-50/30 border-primary-100'}`}>
      <div className="flex gap-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${colors[notification.type]}`}>
          <Icon size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-1">
            <p className={`text-sm ${notification.read ? 'text-slate-600' : 'text-slate-900 font-semibold'}`}>
              {notification.message}
            </p>
            {!notification.read && (
              <button 
                onClick={() => onMarkRead(notification._id)}
                className="text-primary-600 hover:text-primary-700 p-1"
                title="Mark as read"
              >
                <Check size={16} />
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400">
            {new Date(notification.createdAt).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`, {});
      setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
        <p className="text-slate-500">Stay updated with your team's progress.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-500">Loading notifications...</div>
      ) : (
        <div className="space-y-4">
          {notifications.length > 0 ? notifications.map(notification => (
            <NotificationItem 
              key={notification._id} 
              notification={notification} 
              onMarkRead={handleMarkRead}
            />
          )) : (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                <Bell size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">All caught up!</h3>
              <p className="text-slate-500">You don't have any new notifications at the moment.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;
