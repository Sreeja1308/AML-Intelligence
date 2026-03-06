import networkx as nx


def build_network(data):

    G = nx.Graph()

    for tx in data:

        user = tx["user_id"]
        merchant = tx["merchant_id"]

        G.add_node(user)
        G.add_node(merchant)

        G.add_edge(user, merchant)

    nodes = [{"id": n} for n in G.nodes()]
    edges = [{"source": u, "target": v} for u, v in G.edges()]

    return {"nodes": nodes, "edges": edges}