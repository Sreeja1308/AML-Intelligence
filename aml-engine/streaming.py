import random
import numpy as np
from typing import Dict, Any

class TransactionStreamer:
    def __init__(self):
        self.users = list(range(1, 21))  # Users 1-20
        self.merchants = list(range(101, 121))  # Merchants 101-120
        
    def generate_transaction(self) -> Dict[str, Any]:
        """Generate a realistic simulated transaction"""
        # Decide if this is suspicious
        is_suspicious = random.random() < 0.3  # 30% suspicious
        
        if is_suspicious:
            # Generate suspicious pattern
            amount = random.choice([
                random.uniform(9000, 10000),  # Near threshold
                random.uniform(20000, 50000),  # Very large
            ])
            
            # Suspicious users
            sender = random.choice([5, 8, 12, 15, 19])  # Designated suspicious users
        else:
            # Normal transaction
            amount = round(random.uniform(10, 5000), 2)
            sender = random.choice(self.users)
        
        receiver = random.choice(self.merchants)
        
        return {
            'sender_id': sender,       
            'receiver_id': receiver, 
            'amount': amount,
            'timestamp': np.datetime64('now').astype(str)
        }