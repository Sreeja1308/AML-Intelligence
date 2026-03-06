import React, { useEffect, useState, useRef } from "react";
import api from "../api";

export default function LiveStream() {
  const [transactions, setTransactions] = useState([]);
  const [isStreaming, setIsStreaming] = useState(true);
  const streamRef = useRef();

  useEffect(() => {
    if (isStreaming) {
      streamRef.current = setInterval(async () => {
        try {
          const response = await api.get("/simulate");
          setTransactions(prev => {
            const newTxns = [response.data, ...prev].slice(0, 10);
            return newTxns;
          });
        } catch (error) {
          console.error("Stream error:", error);
        }
      }, 3000);
    }

    return () => {
      if (streamRef.current) {
        clearInterval(streamRef.current);
      }
    };
  }, [isStreaming]);

  const getAmountColor = (amount) => {
    if (amount > 10000) return 'text-red-400 font-bold';
    if (amount > 5000) return 'text-yellow-400';
    return 'text-green-400';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Recent Transactions</h3>
        <button
          onClick={() => setIsStreaming(!isStreaming)}
          className={`px-3 py-1 rounded-full text-xs ${
            isStreaming ? 'bg-green-500' : 'bg-red-500'
          }`}
        >
          {isStreaming ? '● Live' : '○ Paused'}
        </button>
      </div>

      <div className="space-y-2 max-h-80 overflow-y-auto">
        {transactions.map((tx, index) => (
          <div
            key={index}
            className="bg-white/5 p-3 rounded-xl animate-fade-in"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">👤 {tx.user_id}</span>
                  <span className="text-xs text-gray-400">→</span>
                  <span className="text-sm">🏪 {tx.merchant_id}</span>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(tx.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <span className={`font-mono ${getAmountColor(tx.amount)}`}>
                ${tx.amount.toLocaleString()}
              </span>
            </div>
            
            {tx.amount > 10000 && (
              <div className="mt-1 text-xs text-red-400 flex items-center gap-1">
                <span>⚠️</span>
                <span>Suspicious amount detected</span>
              </div>
            )}
          </div>
        ))}

        {transactions.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            Waiting for transactions...
          </div>
        )}
      </div>
    </div>
  );
}