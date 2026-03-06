import React from 'react';

export default function ShapExplanation({ userId, explanation }) {
  const getFactorColor = (value) => {
    if (value > 0.3) return 'text-red-400';
    if (value > 0.1) return 'text-yellow-400';
    return 'text-green-400';
  };

  const factorLabels = {
    'high_avg_amount': 'High Average Amount',
    'extreme_amount': 'Extreme Transaction',
    'high_velocity': 'High Transaction Velocity',
    'many_recipients': 'Multiple Recipients'
  };

  if (!explanation || Object.keys(explanation).length === 0) {
    return (
      <div className="text-gray-400 text-center py-4">
        No AI explanation available for this user
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white/5 p-4 rounded-xl">
        <h3 className="font-semibold mb-2">User #{userId}</h3>
        <p className="text-sm text-gray-300 mb-3">
          AI-powered explanation of risk factors:
        </p>
        
        <div className="space-y-3">
          {Object.entries(explanation).map(([key, value]) => (
            <div key={key} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>{factorLabels[key] || key}</span>
                <span className={getFactorColor(value)}>
                  {(value * 100).toFixed(0)}% impact
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-yellow-400 to-red-500 h-2 rounded-full"
                  style={{ width: `${value * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-white/10">
          <p className="text-xs text-gray-400">
            SHAP values show the contribution of each factor to the overall risk score.
            Higher values indicate stronger influence.
          </p>
        </div>
      </div>
    </div>
  );
}