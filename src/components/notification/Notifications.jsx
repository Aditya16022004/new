import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IoIosArrowForward,
  IoIosArrowBack,
} from "react-icons/io";
import {
  TfiControlSkipForward,
  TfiControlSkipBackward,
} from "react-icons/tfi";
import { IoSearchOutline, IoCheckmarkDone } from "react-icons/io5";
import { FaExclamationTriangle, FaExclamationCircle, FaInfoCircle, FaCheckCircle } from 'react-icons/fa';
import { MdDelete } from 'react-icons/md';

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionFeedback, setActionFeedback] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [totalPages, setTotalPages] = useState(1);

  // Statistics
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    read: 0,
    dismissed: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0
  });

  const apiURL = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    fetchNotifications();
    fetchStats();
  }, [currentPage, itemsPerPage, selectedStatus, selectedSeverity]);

  useEffect(() => {
    applyFilters();
  }, [searchTerm, notifications]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const params = new URLSearchParams({
        page: currentPage,
        limit: itemsPerPage,
        ...(selectedStatus && { status: selectedStatus }),
        ...(selectedSeverity && { severity: selectedSeverity })
      });

      const response = await fetch(`${apiURL}/api/notifications?${params}`, {
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        setNotifications(data.notifications || []);
        setFilteredNotifications(data.notifications || []);
        setTotalPages(data.pagination?.totalPages || 1);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      showFeedback('error', 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`${apiURL}/api/notifications/stats?days=30`, {
        headers: {
          'Authorization': token
        }
      });

      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...notifications];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(n =>
        n.title?.toLowerCase().includes(term) ||
        n.message?.toLowerCase().includes(term) ||
        n.device_type?.toLowerCase().includes(term) ||
        n.did?.toLowerCase().includes(term) ||
        n.error_code?.toLowerCase().includes(term)
      );
    }

    setFilteredNotifications(filtered);
  };

  const showFeedback = (type, message) => {
    setActionFeedback({ type, message });
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const handleMarkAsRead = async (notificationId, source) => {
    // Show info message for read-only alert_log notifications
    if (source === 'alert_log') {
      showFeedback('info', 'Alert logs are read-only. Use alert management to update status.');
      return;
    }
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`${apiURL}/api/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        if (data.message && data.message.includes('read-only')) {
          showFeedback('info', 'Alert logs are read-only. Use alert management to update status.');
        } else {
          showFeedback('success', 'Marked as read');
        }
        fetchNotifications();
        fetchStats();
      }
    } catch (error) {
      console.error('Error marking as read:', error);
      showFeedback('error', 'Failed to update notification');
    }
  };

  const handleDismiss = async (notificationId, source) => {
    // Show info message for read-only alert_log notifications
    if (source === 'alert_log') {
      showFeedback('info', 'Alert logs are read-only. Use alert management to update status.');
      return;
    }
    
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`${apiURL}/api/notifications/${notificationId}/dismiss`, {
        method: 'PUT',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        if (data.message && data.message.includes('read-only')) {
          showFeedback('info', 'Alert logs are read-only. Use alert management to update status.');
        } else {
          showFeedback('success', 'Notification dismissed');
        }
        fetchNotifications();
        fetchStats();
      }
    } catch (error) {
      console.error('Error dismissing notification:', error);
      showFeedback('error', 'Failed to dismiss notification');
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!window.confirm('Mark all notifications as read?')) return;

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`${apiURL}/api/notifications/read-all`, {
        method: 'PUT',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        showFeedback('success', `Marked ${data.updated} notifications as read`);
        fetchNotifications();
        fetchStats();
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
      showFeedback('error', 'Failed to update notifications');
    }
  };

  const handleDismissAll = async () => {
    if (!window.confirm('Dismiss all notifications? This action cannot be undone.')) return;

    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const response = await fetch(`${apiURL}/api/notifications/dismiss-all`, {
        method: 'PUT',
        headers: {
          'Authorization': token,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        showFeedback('success', `Dismissed ${data.dismissed} notifications`);
        fetchNotifications();
        fetchStats();
      }
    } catch (error) {
      console.error('Error dismissing all:', error);
      showFeedback('error', 'Failed to dismiss notifications');
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return <FaExclamationTriangle className="w-5 h-5 text-red-500" />;
      case 'high':
        return <FaExclamationCircle className="w-5 h-5 text-orange-500" />;
      case 'medium':
        return <FaExclamationCircle className="w-5 h-5 text-yellow-500" />;
      case 'low':
        return <FaInfoCircle className="w-5 h-5 text-blue-500" />;
      default:
        return <FaInfoCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: 'bg-red-500',
      high: 'bg-orange-500',
      medium: 'bg-yellow-500',
      low: 'bg-blue-500'
    };
    return colors[severity] || 'bg-gray-500';
  };

  const getStatusColor = (status) => {
    const colors = {
      unread: 'bg-red-500',
      read: 'bg-green-500',
      dismissed: 'bg-gray-500'
    };
    return colors[status] || 'bg-gray-500';
  };

  const goFirst = () => setCurrentPage(1);
  const goPrev = () => setCurrentPage(Math.max(1, currentPage - 1));
  const goNext = () => setCurrentPage(Math.min(totalPages, currentPage + 1));
  const goLast = () => setCurrentPage(totalPages);

  return (
    <div className="component-body">
      {/* Action Feedback */}
      {actionFeedback && (
        <div className={`fixed top-20 right-6 z-50 px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 animate-fade-in ${
          actionFeedback.type === 'success' ? 'bg-green-600 text-white' : 
          actionFeedback.type === 'info' ? 'bg-blue-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {actionFeedback.type === 'success' ? (
            <FaCheckCircle className="w-5 h-5" />
          ) : actionFeedback.type === 'info' ? (
            <FaInfoCircle className="w-5 h-5" />
          ) : (
            <FaExclamationCircle className="w-5 h-5" />
          )}
          <span className="font-medium">{actionFeedback.message}</span>
        </div>
      )}

      {/* Header */}
<div className="flex justify-between items-center mb-6 w-full">
  <h1 className="page-header select-none">Notifications</h1>

  <div className="flex gap-3 shrink-0">
    <button
      onClick={handleMarkAllAsRead}
      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
    >
      <IoCheckmarkDone className="w-5 h-5" />
      Mark All Read
    </button>
    <button
      onClick={handleDismissAll}
      className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition"
    >
      <MdDelete className="w-5 h-5" />
      Dismiss All
    </button>
  </div>
</div>



      {/* Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 mb-6 w-full">
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
          <div className="text-gray-400 text-sm">Total</div>
          <div className="text-white text-2xl font-bold">{stats.total || 0}</div>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-lg">
          <div className="text-red-400 text-sm">Unread</div>
          <div className="text-red-400 text-2xl font-bold">{stats.unread || 0}</div>
        </div>
        <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-lg">
          <div className="text-green-400 text-sm">Read</div>
          <div className="text-green-400 text-2xl font-bold">{stats.read || 0}</div>
        </div>
        <div className="bg-gray-500/10 border border-gray-500/20 p-4 rounded-lg">
          <div className="text-gray-400 text-sm">Dismissed</div>
          <div className="text-gray-400 text-2xl font-bold">{stats.dismissed || 0}</div>
        </div>
        <div className="bg-red-600/10 border border-red-600/20 p-4 rounded-lg">
          <div className="text-red-500 text-sm">Critical</div>
          <div className="text-red-500 text-2xl font-bold">{stats.critical || 0}</div>
        </div>
        <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-lg">
          <div className="text-orange-500 text-sm">High</div>
          <div className="text-orange-500 text-2xl font-bold">{stats.high || 0}</div>
        </div>
        <div className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-lg">
          <div className="text-yellow-500 text-sm">Medium</div>
          <div className="text-yellow-500 text-2xl font-bold">{stats.medium || 0}</div>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg">
          <div className="text-blue-500 text-sm">Low</div>
          <div className="text-blue-500 text-2xl font-bold">{stats.low || 0}</div>
        </div>
      </div>

      {/* Filters */}
<div className="mb-6">
  <div className="flex flex-wrap gap-4 items-center">

    {/* Search */}
    <div className="relative flex-1 min-w-[260px]">
      <input
        type="text"
        placeholder="Search notifications..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="selection-item pr-10 w-full"
      />
      <IoSearchOutline className="absolute w-6 h-6 right-3 top-3 text-white opacity-50" />
    </div>

    {/* Status Filter */}
    <select
      value={selectedStatus}
      onChange={(e) => setSelectedStatus(e.target.value)}
      className="selection-item w-[160px]"
    >
      <option value="">All Status</option>
      <option value="unread">Unread</option>
      <option value="read">Read</option>
      <option value="dismissed">Dismissed</option>
    </select>

    {/* Severity Filter */}
    <select
      value={selectedSeverity}
      onChange={(e) => setSelectedSeverity(e.target.value)}
      className="selection-item w-[160px]"
    >
      <option value="">All Severity</option>
      <option value="critical">Critical</option>
      <option value="high">High</option>
      <option value="medium">Medium</option>
      <option value="low">Low</option>
    </select>

    {/* Clear Filters */}
    {(searchTerm || selectedStatus || selectedSeverity) && (
      <button
        onClick={() => {
          setSearchTerm('');
          setSelectedStatus('');
          setSelectedSeverity('');
        }}
        className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-medium"
      >
        Clear Filters
      </button>
    )}
  </div>
</div>



      {/* Notifications List */}
      <div className="alert-table-container">
        {loading ? (
          <div className="text-center p-10 text-white">Loading notifications...</div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center p-10 text-gray-400">No notifications found</div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.notification_id}
                className={`bg-slate-800 border-l-4 rounded-lg p-5 hover:bg-slate-700/50 transition-all cursor-pointer ${
                  notification.status === 'unread' ? 'border-l-blue-500 bg-blue-500/5' : 'border-l-gray-600'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Severity Icon */}
                  <div className="flex-shrink-0 mt-1">
                    {getSeverityIcon(notification.severity)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="text-white font-semibold text-lg">{notification.title}</h3>
                      <div className="flex gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold text-white uppercase ${getSeverityColor(notification.severity)}`}>
                          {notification.severity}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold text-white uppercase ${getStatusColor(notification.status)}`}>
                          {notification.status}
                        </span>
                        {/* Show source badge */}
                        {notification.source === 'alert_log' && (
                          <span className="px-3 py-1 rounded-full text-xs font-bold text-white uppercase bg-purple-600">
                            Alert Log
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-gray-300 mb-3">{notification.message}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span><strong>Device:</strong> {notification.device_type} ({notification.did})</span>
                        <span><strong>Error:</strong> {notification.error_code}</span>
                        <span><strong>Location:</strong> {notification.loc_name}</span>
                        <span><strong>Time:</strong> {new Date(notification.alert_timestamp || notification.created_at).toLocaleString()}</span>
                      </div>

                      <div className="flex gap-2">
                        {/* Show different actions based on source */}
                        {notification.source === 'alert_log' ? (
                          <button
                            onClick={() => navigate('/alerts-log')}
                            className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs font-medium transition-colors"
                          >
                            Manage Alert
                          </button>
                        ) : (
                          <>
                            {notification.status === 'unread' && (
                              <button
                                onClick={() => handleMarkAsRead(notification.notification_id, notification.source)}
                                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition-colors"
                              >
                                Mark Read
                              </button>
                            )}
                            {notification.status !== 'dismissed' && (
                              <button
                                onClick={() => handleDismiss(notification.notification_id, notification.source)}
                                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-medium transition-colors"
                              >
                                Dismiss
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-6 px-4">
            <div className="flex items-center gap-2 text-white">
              <label>Items/page:</label>
              <select
                className="bg-[#0f172b] border border-gray-600 rounded px-2 py-1"
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                {[10, 20, 50, 100].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>

            <div className="text-white">
              Page {currentPage} of {totalPages}
            </div>

            <div className="flex gap-2">
              <button onClick={goFirst} disabled={currentPage === 1} className="pagination-btn">
                <TfiControlSkipBackward />
              </button>
              <button onClick={goPrev} disabled={currentPage === 1} className="pagination-btn">
                <IoIosArrowBack />
              </button>
              <button onClick={goNext} disabled={currentPage === totalPages} className="pagination-btn">
                <IoIosArrowForward />
              </button>
              <button onClick={goLast} disabled={currentPage === totalPages} className="pagination-btn">
                <TfiControlSkipForward />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
