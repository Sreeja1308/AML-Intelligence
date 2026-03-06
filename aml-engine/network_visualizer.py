import networkx as nx
from typing import List, Dict, Any
import random

class NetworkVisualizer:
    def __init__(self):
        self.color_map = {
            'low': '#00ff00',
            'medium': '#ffff00',
            'high': '#ff0000'
        }
    
    def build_network(self, transactions: List, center_user: int, depth: int = 2) -> Dict[str, Any]:
        """Build ego network around a user"""
        G = nx.DiGraph()
        
        # Add edges from transactions
        for txn in transactions:
            G.add_edge(txn.sender_id, txn.receiver_id, weight=txn.amount)
        
        # Get ego network
        try:
            if center_user in G:
                nodes = set([center_user])
                # BFS to get nodes within depth
                for node in list(nodes):
                    if depth > 0:
                        successors = list(G.successors(node))
                        predecessors = list(G.predecessors(node))
                        nodes.update(successors)
                        nodes.update(predecessors)
                
                # Create subgraph
                subgraph = G.subgraph(nodes)
                
                # Convert to vis format
                nodes_data = []
                for node in subgraph.nodes():
                    # Determine risk color (you'd get this from DB in real app)
                    risk_level = random.choice(['low', 'medium', 'high'])
                    nodes_data.append({
                        'id': node,
                        'color': self.color_map[risk_level],
                        'size': 10 if node == center_user else 5
                    })
                
                edges_data = []
                for u, v, data in subgraph.edges(data=True):
                    edges_data.append({
                        'source': u,
                        'target': v,
                        'weight': data.get('weight', 1)
                    })
                
                return {
                    'nodes': nodes_data,
                    'edges': edges_data
                }
        except Exception as e:
            print(f"Network build error: {e}")
        
        return {'nodes': [], 'edges': []}
    
    def build_full_network(self, transactions: List) -> Dict[str, Any]:
        """Build full transaction network"""
        G = nx.DiGraph()
        
        for txn in transactions:
            G.add_edge(txn.sender_id, txn.receiver_id, weight=txn.amount)
        
        nodes_data = [{'id': node} for node in G.nodes()]
        edges_data = [{'source': u, 'target': v} for u, v in G.edges()]
        
        return {'nodes': nodes_data, 'edges': edges_data}