from sqlalchemy import Column, Integer, Float, String, DateTime, Boolean, ForeignKey, JSON
from sqlalchemy.sql import func
from database import Base

class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, index=True)
    receiver_id = Column(Integer, index=True)
    amount = Column(Float)
    timestamp = Column(DateTime, server_default=func.now())
    is_simulated = Column(Boolean, default=False)

class RiskAnalysis(Base):
    __tablename__ = "risk_analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    risk_score = Column(Float)
    risk_level = Column(String(20))
    triggers = Column(JSON)  # Store as JSON array
    shap_explanation = Column(JSON)  # Store SHAP values
    analyzed_at = Column(DateTime, server_default=func.now())

class FraudAlert(Base):
    __tablename__ = "fraud_alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    alert_type = Column(String(50))
    severity = Column(String(20))
    description = Column(String(500))
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())