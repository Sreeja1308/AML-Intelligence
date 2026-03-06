from pydantic import BaseModel, Field, validator
from typing import List, Optional, Dict, Any
from datetime import datetime

class TransactionCreate(BaseModel):
    sender_id: int
    receiver_id: int
    amount: float = Field(gt=0, description="Amount must be positive")
    timestamp: Optional[str] = None
    
    @validator('amount')
    def validate_amount(cls, v):
        if v <= 0:
            raise ValueError('Amount must be positive')
        return v

class TransactionList(BaseModel):
    transactions: List[TransactionCreate]

class TransactionResponse(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    amount: float
    timestamp: datetime
    
    class Config:
        from_attributes = True

class RiskResult(BaseModel):
    user_id: int
    risk_score: float
    risk_level: str
    triggers: List[str]
    shap_explanation: Optional[Dict[str, float]] = None

class GraphData(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]

class AlertResponse(BaseModel):
    id: int
    user_id: int
    alert_type: str
    severity: str
    description: str
    created_at: datetime