export default function RiskTable({ data, onUserClick }) {
  const getBadgeClass = (level) => {
    switch(level) {
      case 'High': return 'badge-high';
      case 'Medium': return 'badge-medium';
      default: return 'badge-low';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 60) return 'text-red-400';
    if (score >= 30) return 'text-yellow-400';
    return 'text-green-400';
  };

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        No analysis data yet. Click "Run AML Analysis" to start.
      </div>
    );
  }

  return (
    <table>
      <thead>
        <tr>
          <th>User ID</th>
          <th>Risk Score</th>
          <th>Risk Level</th>
          <th>Triggers</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {data.map((r, i) => (
          <tr 
            key={i}
            className="hover:bg-white/5 transition-colors cursor-pointer"
            onClick={() => onUserClick(r.user_id)}
          >
            <td className="font-medium">👤 {r.user_id}</td>
            <td>
              <span className={getScoreColor(r.risk_score)}>
                {r.risk_score?.toFixed(2)}
              </span>
            </td>
            <td>
              <span className={getBadgeClass(r.risk_level)}>
                {r.risk_level}
              </span>
            </td>
            <td>
              {r.triggers?.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {r.triggers.map((trigger, idx) => (
                    <span 
                      key={idx}
                      className="px-2 py-1 bg-white/10 rounded-full text-xs"
                    >
                      {trigger}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-gray-400">None</span>
              )}
            </td>
            <td>
              <button 
                className="text-blue-400 hover:text-blue-300 text-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onUserClick(r.user_id);
                }}
              >
                View Details →
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}