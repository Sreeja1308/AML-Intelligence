import React, { useState, useEffect } from "react";
import axios from "../api";
import RiskChart from "./RiskChart";
import RiskTable from "./RiskTable";
import TransactionForm from "./TransactionForm";
import FraudNetwork from "./FraudNetwork";
import LiveStream from "./LiveStream";
import ShapExplanation from "./ShapExplanation";
import AlertsPanel from "./AlertsPanel";
import UserDetailsPanel from "./UserDetailsPanel"; // 👈 IMPORT THE COMPONENT

function Dashboard() {
  const [riskData, setRiskData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [alerts, setAlerts] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [networkData, setNetworkData] = useState(null);
  const [shapData, setShapData] = useState(null);
  
  // Add these state variables
  const [showDetailsPanel, setShowDetailsPanel] = useState(false);

  // Fetch alerts on mount
  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await axios.get("/alerts");
      setAlerts(response.data);
    } catch (error) {
      console.error("Error fetching alerts:", error);
    }
  };

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/analyze");
      setRiskData(response.data);
    } catch (error) {
      console.error("Error running analysis:", error);
      alert("Failed to run analysis. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Update handleUserClick
  const handleUserClick = async (userId) => {
    setSelectedUser(userId);
    setShowDetailsPanel(true); // Show details panel
    
    // Fetch network for this user
    try {
      const networkResponse = await axios.get(`/network/${userId}?depth=2`);
      setNetworkData(networkResponse.data);
      
      // Get SHAP explanation from risk data
      const userRisk = riskData.find(r => r.user_id === userId);
      if (userRisk?.shap_explanation) {
        setShapData(userRisk.shap_explanation);
      }
    } catch (error) {
      console.error("Error fetching user details:", error);
    }
  };

  // Add handler for viewing in network
  const handleViewInNetwork = (userId) => {
    setSelectedUser(userId);
    setActiveTab('network');
    setShowDetailsPanel(false); // Close the panel
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="header">🚀 AML Intelligence Dashboard</h1>
        <div className="flex gap-2">
          <button 
            className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`tab-button ${activeTab === 'network' ? 'active' : ''}`}
            onClick={() => setActiveTab('network')}
          >
            Network Graph
          </button>
          <button 
            className={`tab-button ${activeTab === 'alerts' ? 'active' : ''}`}
            onClick={() => setActiveTab('alerts')}
          >
            Alerts ({alerts.length})
          </button>
        </div>
      </div>

      {/* Main Content */}
      {activeTab === 'overview' && (
        <>
          {/* Input and Chart Grid */}
          <div className="grid">
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Add Transaction</h2>
              <TransactionForm />
              
              <button 
                className="button-secondary mt-4"
                onClick={runAnalysis}
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Analyzing...
                  </span>
                ) : "Run AML Analysis"}
              </button>
            </div>

            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Risk Distribution</h2>
              <RiskChart data={riskData} />
            </div>
          </div>

          {/* Risk Table */}
          <div className="table-card mt-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Risk Analysis Results</h2>
              {riskData.length > 0 && (
                <span className="text-sm text-gray-400">
                  {riskData.filter(r => r.risk_level === 'High').length} High Risk Users
                </span>
              )}
            </div>
            <RiskTable 
              data={riskData} 
              onUserClick={handleUserClick}
            />
          </div>

          {/* Live Transaction Stream */}
          <div className="grid grid-cols-2 gap-6 mt-6">
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Live Transaction Stream</h2>
              <LiveStream />
            </div>
            
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">AI Explanation</h2>
              {selectedUser && shapData ? (
                <ShapExplanation 
                  userId={selectedUser} 
                  explanation={shapData}
                />
              ) : (
                <p className="text-gray-400">Click a user to see AI explanation</p>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === 'network' && (
        <div className="card" style={{ height: '600px' }}>
          <h2 className="text-xl font-semibold mb-4">Fraud Network Visualization</h2>
          <FraudNetwork 
            data={networkData} 
            selectedUser={selectedUser}
          />
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Fraud Alerts</h2>
          <AlertsPanel 
            alerts={alerts} 
            onResolve={fetchAlerts}
          />
        </div>
      )}

      {/* 👇 User Details Panel - NOW PROPERLY PLACED INSIDE RETURN */}
      {showDetailsPanel && (
        <UserDetailsPanel
          user={selectedUser}
          riskData={riskData}
          shapData={shapData}
          onClose={() => setShowDetailsPanel(false)}
          onViewNetwork={handleViewInNetwork}
        />
      )}
    </div>
  );
}

export default Dashboard;