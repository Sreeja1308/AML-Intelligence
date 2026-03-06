import React from 'react';
import api from '../api';

export default function AlertsPanel({ alerts, onResolve }) {
  const handleResolve = async (alertId) => {
    try {
      await api.post(`/alerts/${alertId}/resolve`);
      onResolve(); // Refresh alerts
    } catch (error) {
      console.error("Error resolving alert:", error);
    }
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'HIGH': return 'bg-red-500';
      case 'MEDIUM': return 'bg-yellow-500';
      default: return 'bg-blue-500';
    }
  };

  if (alerts.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        No active alerts
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className="bg-white/5 p-4 rounded-xl border-l-4 border-red-500"
        >
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-1 rounded-full text-xs ${getSeverityColor(alert.severity)}`}>
                  {alert.severity}
                </span>
                <span className="text-sm font-medium">
                  User #{alert.user_id}
                </span>
              </div>
              
              <p className="text-sm text-gray-300 mb-2">
                {alert.description}
              </p>
              
              <p className="text-xs text-gray-400">
                {new Date(alert.created_at).toLocaleString()}
              </p>
            </div>

            <button
              onClick={() => handleResolve(alert.id)}
              className="px-3 py-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-sm transition"
            >
              Resolve
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}