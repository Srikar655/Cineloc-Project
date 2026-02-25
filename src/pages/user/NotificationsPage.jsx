import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Bell, CheckCheck } from 'lucide-react';
import { fetchNotifications, markNotificationsRead } from '../../store/slices/notificationSlice';
import toast from 'react-hot-toast';

const notifTypeColors = {
  booking_confirmed: 'bg-green-500/20 text-green-400',
  booking_cancelled: 'bg-red-500/20 text-red-400',
  booking_created: 'bg-blue-500/20 text-blue-400',
  payment_success: 'bg-green-500/20 text-green-400',
  general: 'bg-gray-500/20 text-gray-400',
};

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { list: notifications } = useSelector(state => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkAllRead = async () => {
    await dispatch(markNotificationsRead({ markAll: true }));
    toast.success('All notifications marked as read');
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="pt-20 min-h-screen">
      <div className="page-container py-8 max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white font-display">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-gray-400 mt-1">{unreadCount} unread notifications</p>
            )}
          </div>
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} className="btn-ghost flex items-center gap-2 text-sm">
              <CheckCheck className="w-4 h-4" />
              Mark All Read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="card p-12 text-center">
            <Bell className="w-16 h-16 text-dark-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No notifications</h3>
            <p className="text-gray-400">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map(notif => (
              <div
                key={notif.id}
                className={`card p-4 transition-colors ${!notif.is_read ? 'border-primary-500/30 bg-primary-500/5' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!notif.is_read ? 'bg-primary-500' : 'bg-dark-600'}`} />
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-white font-medium">{notif.title}</p>
                      <span className={`badge text-xs ${notifTypeColors[notif.notification_type] || notifTypeColors.general}`}>
                        {notif.notification_type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mt-1">{notif.message}</p>
                    <p className="text-gray-600 text-xs mt-2">
                      {new Date(notif.created_at).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
