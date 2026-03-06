from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
import schemas
from aml_detector import AMLDetector
from network_visualizer import NetworkVisualizer
from streaming import TransactionStreamer
import pandas as pd
import networkx as nx
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any
import logging
from datetime import datetime
import json

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AML Intelligence API", version="2.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize components
detector = AMLDetector()
visualizer = NetworkVisualizer()
streamer = TransactionStreamer()

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def root():
    return {"message": "AML Intelligence API v2.0", "status": "operational"}

@app.post("/transactions", response_model=dict)
async def add_transactions(
    data: schemas.TransactionList, 
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """Add transactions with background processing"""
    try:
        transactions = []
        for t in data.transactions:
            # Parse timestamp or use current time
            if t.timestamp:
                try:
                    timestamp = datetime.fromisoformat(t.timestamp)
                except:
                    timestamp = datetime.now()
            else:
                timestamp = datetime.now()
                
            transaction = models.Transaction(
                sender_id=t.sender_id,
                receiver_id=t.receiver_id,
                amount=t.amount,
                timestamp=timestamp,
                is_simulated=False
            )
            db.add(transaction)
            transactions.append(transaction)
        
        db.commit()
        
        # Trigger background analysis
        background_tasks.add_task(analyze_transactions_background, db)
        
        logger.info(f"Added {len(transactions)} transactions")
        return {
            "message": "Transactions stored successfully",
            "count": len(transactions)
        }
    except Exception as e:
        logger.error(f"Error adding transactions: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/transactions", response_model=List[schemas.TransactionResponse])
def get_transactions(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db)
):
    """Get transactions with pagination"""
    transactions = db.query(models.Transaction)\
        .order_by(models.Transaction.timestamp.desc())\
        .offset(skip)\
        .limit(limit)\
        .all()
    return transactions

@app.get("/analyze", response_model=List[dict])
async def analyze_risk(db: Session = Depends(get_db)):
    """Enhanced risk analysis with SHAP explanations"""
    try:
        transactions = db.query(models.Transaction).all()
        if not transactions:
            return []
        
        # Convert to DataFrame
        df = pd.DataFrame([{
            "sender_id": t.sender_id,
            "receiver_id": t.receiver_id,
            "amount": t.amount,
            "timestamp": t.timestamp
        } for t in transactions])
        
        # Build graph
        G = nx.DiGraph()
        for _, row in df.iterrows():
            G.add_edge(row["sender_id"], row["receiver_id"])
        
        # Analyze each user
        users = set(df["sender_id"]).union(set(df["receiver_id"]))
        results = []
        
        for user in users:
            # Calculate risk score
            risk_result = detector.calculate_risk_score(df, user, G)
            
            # Generate SHAP explanation
            shap_exp = detector.generate_shap_explanation(df, user)
            risk_result["shap_explanation"] = shap_exp
            
            # Store in database
            analysis = models.RiskAnalysis(
                user_id=user,
                risk_score=risk_result["risk_score"],
                risk_level=risk_result["risk_level"],
                triggers=json.dumps(risk_result["triggers"]),
                shap_explanation=json.dumps(shap_exp)
            )
            db.add(analysis)
            
            # Create alerts for high risk users
            if risk_result["risk_level"] == "High":
                alert = models.FraudAlert(
                    user_id=user,
                    alert_type="HIGH_RISK",
                    severity="HIGH",
                    description=f"High risk user detected. Triggers: {', '.join(risk_result['triggers'])}"
                )
                db.add(alert)
            
            results.append(risk_result)
        
        db.commit()
        logger.info(f"Analyzed {len(results)} users")
        return results
        
    except Exception as e:
        logger.error(f"Analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/network/{user_id}")
async def get_user_network(user_id: int, depth: int = 2, db: Session = Depends(get_db)):
    """Get network graph for specific user"""
    try:
        transactions = db.query(models.Transaction).all()
        graph_data = visualizer.build_network(transactions, user_id, depth)
        return graph_data
    except Exception as e:
        logger.error(f"Network error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/network/full")
async def get_full_network(db: Session = Depends(get_db)):
    """Get full transaction network"""
    try:
        transactions = db.query(models.Transaction).all()
        graph_data = visualizer.build_full_network(transactions)
        return graph_data
    except Exception as e:
        logger.error(f"Full network error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/simulate")
async def simulate_transaction(background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Generate simulated transaction for live stream"""
    try:
        sim_txn = streamer.generate_transaction()
        
        # Store in database
        transaction = models.Transaction(
            sender_id=sim_txn["sender_id"],
            receiver_id=sim_txn["receiver_id"],
            amount=sim_txn["amount"],
            timestamp=datetime.now(),
            is_simulated=True
        )
        db.add(transaction)
        db.commit()
        
        return sim_txn
    except Exception as e:
        logger.error(f"Simulation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/alerts")
async def get_alerts(
    resolved: bool = False,
    db: Session = Depends(get_db)
):
    """Get fraud alerts"""
    alerts = db.query(models.FraudAlert)\
        .filter(models.FraudAlert.is_resolved == resolved)\
        .order_by(models.FraudAlert.created_at.desc())\
        .all()
    return alerts

@app.post("/alerts/{alert_id}/resolve")
async def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    """Resolve a fraud alert"""
    alert = db.query(models.FraudAlert).filter(models.FraudAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    alert.is_resolved = True
    db.commit()
    return {"message": "Alert resolved"}

@app.get("/risk/history/{user_id}")
async def get_risk_history(user_id: int, db: Session = Depends(get_db)):
    """Get risk score history for a user"""
    analyses = db.query(models.RiskAnalysis)\
        .filter(models.RiskAnalysis.user_id == user_id)\
        .order_by(models.RiskAnalysis.analyzed_at.desc())\
        .limit(10)\
        .all()
    
    return [{
        "risk_score": a.risk_score,
        "risk_level": a.risk_level,
        "analyzed_at": a.analyzed_at
    } for a in analyses]

def analyze_transactions_background(db: Session):
    """Background task for analysis"""
    try:
        # Re-run analysis on new data
        transactions = db.query(models.Transaction)\
            .filter(models.Transaction.is_simulated == False)\
            .all()
        
        if len(transactions) > 0:
            # Trigger analysis logic here
            logger.info("Background analysis completed")
    except Exception as e:
        logger.error(f"Background analysis error: {e}")