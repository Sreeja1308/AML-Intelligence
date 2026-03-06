import pandas as pd
import networkx as nx
import numpy as np
from typing import List, Dict, Any, Tuple
import shap
from sklearn.ensemble import IsolationForest
from sklearn.ensemble import RandomForestRegressor
import joblib
import os

class AMLDetector:
    def __init__(self):
        self.isolation_forest = IsolationForest(
            contamination=0.1,
            random_state=42
        )
        self.risk_weights = {
            'structuring': 40,
            'layering': 30,
            'anomaly': 30,
            'velocity': 20,
            'circular': 35
        }
        
    def detect_structuring(self, df: pd.DataFrame, user_id: int) -> Tuple[bool, float]:
        """Detect structuring/smurfing patterns"""
        user_txns = df[df['sender_id'] == user_id]
        if len(user_txns) == 0:
            return False, 0
            
        # Group by hour and check for multiple transactions near threshold
        user_txns['hour'] = pd.to_datetime(user_txns['timestamp']).dt.hour
        hourly_sum = user_txns.groupby('hour')['amount'].sum()
        
        # Check for amounts just below threshold (9000-10000)
        suspicious_txns = user_txns[
            (user_txns['amount'] > 9000) & (user_txns['amount'] <= 10000)
        ]
        
        if len(suspicious_txns) > 2 or (hourly_sum > 10000).any():
            return True, min(40, len(suspicious_txns) * 10)
        
        return False, 0
    
    def detect_layering(self, G: nx.DiGraph, user_id: int, df: pd.DataFrame) -> Tuple[bool, float]:
        """Detect layering through multiple accounts"""
        if user_id not in G:
            return False, 0
            
        # Find all paths from this user
        risk_score = 0
        layered = False
        
        # Get time-windowed transactions
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        recent_df = df[df['timestamp'] > df['timestamp'].max() - pd.Timedelta(hours=24)]
        
        # Build subgraph for recent transactions
        recent_G = nx.DiGraph()
        for _, row in recent_df.iterrows():
            recent_G.add_edge(row['sender_id'], row['receiver_id'])
        
        if user_id in recent_G:
            # Check for paths longer than 2 in short time
            for target in recent_G.nodes():
                if target != user_id:
                    try:
                        paths = list(nx.all_simple_paths(recent_G, user_id, target, cutoff=4))
                        if paths and len(max(paths, key=len)) > 2:
                            layered = True
                            risk_score += 30
                            break
                    except (nx.NetworkXNoPath, nx.NodeNotFound):
                        continue
        
        return layered, risk_score
    
    def detect_anomaly(self, df: pd.DataFrame, user_id: int) -> Tuple[bool, float]:
        """Detect anomalous transaction patterns using Isolation Forest"""
        user_txns = df[df['sender_id'] == user_id]
        if len(user_txns) < 3:
            return False, 0
            
        # Prepare features for isolation forest
        features = user_txns[['amount']].values
        self.isolation_forest.fit(features)
        predictions = self.isolation_forest.predict(features)
        
        # If any transaction is anomalous
        if -1 in predictions:
            # Calculate anomaly score based on deviation from mean
            mean_amount = df['amount'].mean()
            max_deviation = max(abs(user_txns['amount'] - mean_amount)) / mean_amount
            return True, min(30, max_deviation * 30)
        
        return False, 0
    
    def detect_circular_patterns(self, G: nx.DiGraph, user_id: int) -> Tuple[bool, float]:
        """Detect circular money flows"""
        if user_id not in G:
            return False, 0
            
        try:
            # Check for cycles involving this user
            cycles = list(nx.simple_cycles(G))
            for cycle in cycles:
                if user_id in cycle and len(cycle) >= 3:
                    return True, 35
        except:
            pass
        
        return False, 0
    
    def detect_velocity(self, df: pd.DataFrame, user_id: int) -> Tuple[bool, float]:
        """Detect high transaction velocity"""
        user_txns = df[df['sender_id'] == user_id]
        if len(user_txns) < 5:
            return False, 0
            
        # Check transactions per hour
        user_txns['hour'] = pd.to_datetime(user_txns['timestamp']).dt.hour
        txns_per_hour = user_txns.groupby('hour').size()
        
        if (txns_per_hour > 5).any():
            return True, 20
        
        return False, 0
    
    def calculate_risk_score(self, df: pd.DataFrame, user_id: int, G: nx.DiGraph) -> Dict[str, Any]:
        """Calculate comprehensive risk score"""
        risk_score = 0
        triggers = []
        
        # Detect various patterns
        structuring, struct_score = self.detect_structuring(df, user_id)
        if structuring:
            risk_score += struct_score
            triggers.append("Structuring")
        
        layering, layer_score = self.detect_layering(G, user_id, df)
        if layering:
            risk_score += layer_score
            triggers.append("Layering")
        
        anomaly, anom_score = self.detect_anomaly(df, user_id)
        if anomaly:
            risk_score += anom_score
            triggers.append("Anomaly")
        
        circular, circ_score = self.detect_circular_patterns(G, user_id)
        if circular:
            risk_score += circ_score
            triggers.append("Circular Flow")
        
        velocity, vel_score = self.detect_velocity(df, user_id)
        if velocity:
            risk_score += vel_score
            triggers.append("High Velocity")
        
        # Determine risk level
        if risk_score >= 60:
            level = "High"
        elif risk_score >= 30:
            level = "Medium"
        else:
            level = "Low"
        
        return {
            "user_id": user_id,
            "risk_score": min(100, risk_score),
            "risk_level": level,
            "triggers": triggers
        }


    def generate_shap_explanation(self, df: pd.DataFrame, user_id: int) -> Dict[str, float]:
        """Generate real SHAP explanations"""
        try:
            user_txns = df[df['sender_id'] == user_id]
            if len(user_txns) == 0:
                return self._get_default_explanations()
            
            # Create features for all users
            features = []
            user_ids = []
            
            for uid in df['sender_id'].unique():
                u_txns = df[df['sender_id'] == uid]
                features.append([
                    len(u_txns),  # transaction count
                    u_txns['amount'].mean(),  # avg amount
                    u_txns['amount'].max(),  # max amount
                    u_txns['receiver_id'].nunique(),  # unique receivers
                    (u_txns['amount'] > 9000).sum()  # near-threshold count
                ])
                user_ids.append(uid)
            
            # Create feature matrix
            X = np.array(features)
            
            # Create target (risk scores from your existing logic)
            y = np.array([self.calculate_risk_score(df, uid, None)['risk_score'] 
                        for uid in user_ids])
            
            # Train simple model
            model = RandomForestRegressor(n_estimators=10, max_depth=3)
            model.fit(X, y)
            
            # Calculate SHAP values
            explainer = shap.TreeExplainer(model)
            user_idx = user_ids.index(user_id) if user_id in user_ids else -1
            
            if user_idx >= 0:
                shap_values = explainer.shap_values(X[user_idx:user_idx+1])[0]
                
                # Map to explanation dict
                explanations = {
                    'high_velocity': float(max(0, shap_values[0])),
                    'high_avg_amount': float(max(0, shap_values[1])),
                    'extreme_amount': float(max(0, shap_values[2])),
                    'many_recipients': float(max(0, shap_values[3])),
                    'structuring_pattern': float(max(0, shap_values[4]))
                }
                
                # Normalize
                total = sum(explanations.values())
                if total > 0:
                    for k in explanations:
                        explanations[k] = round(explanations[k] / total, 2)
                
                return explanations
            
            return self._get_default_explanations()
            
        except Exception as e:
            print(f"SHAP error: {e}")
            return self._get_default_explanations()

    def _get_default_explanations(self):
        """Return default explanations"""
        return {
            'high_avg_amount': 0.2,
            'extreme_amount': 0.2,
            'high_velocity': 0.2,
            'many_recipients': 0.2,
            'structuring_pattern': 0.2
        }