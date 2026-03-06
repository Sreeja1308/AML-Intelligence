// components/UserDetailsPanel.js
import React from 'react';
import ShapExplanation from './ShapExplanation';

export default function UserDetailsPanel({ user, riskData, shapData, onClose, onViewNetwork }) {
  if (!user) return null;
  
  const userRisk = riskData.find(r => r.user_id === user);
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[#1e1e2f] rounded-2xl p-6 max-w-2xl w-full mx-4 border border-white/10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">User #{user} Details</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white text-xl"
          >
            ✕
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-white/5 p-4 rounded-xl">
            <div className="text-sm text-gray-400">Risk Score</div>
            <div className={`text-3xl font-bold ${
              userRisk?.risk_score >= 60 ? 'text-red-400' :
              userRisk?.risk_score >= 30 ? 'text-yellow-400' :
              'text-green-400'
            }`}>
              {userRisk?.risk_score?.toFixed(1) || 'N/A'}
            </div>
          </div>
          
          <div className="bg-white/5 p-4 rounded-xl">
            <div className="text-sm text-gray-400">Risk Level</div>
            <div className={`text-2xl font-bold ${
              userRisk?.risk_level === 'High' ? 'text-red-400' :
              userRisk?.risk_level === 'Medium' ? 'text-yellow-400' :
              'text-green-400'
            }`}>
              {userRisk?.risk_level || 'Unknown'}
            </div>
          </div>
        </div>
        
        <div className="bg-white/5 p-4 rounded-xl mb-4">
          <div className="text-sm text-gray-400 mb-2">Triggers</div>
          <div className="flex flex-wrap gap-2">
            {userRisk?.triggers?.map((trigger, i) => (
              <span key={i} className="px-3 py-1 bg-red-500/20 text-red-300 rounded-full text-sm">
                {trigger}
              </span>
            ))}
            {(!userRisk?.triggers || userRisk.triggers.length === 0) && (
              <span className="text-gray-400">No triggers</span>
            )}
          </div>
        </div>
        
        {shapData && (
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">AI Explanation</h3>
            <ShapExplanation userId={user} explanation={shapData} />
          </div>
        )}
        
        <div className="flex gap-3">
          <button
            onClick={() => {
              onViewNetwork(user);
              onClose();
            }}
            className="flex-1 button-primary"
          >
            View in Network Graph
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-white/10 hover:bg-white/20 rounded-xl py-3 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}