import React, { useEffect, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import api from "../api";

export default function FraudNetwork({ data, selectedUser }) {
  const [graph, setGraph] = useState({ nodes: [], links: [] });
  const [loading, setLoading] = useState(false);
  const graphRef = useRef();

  useEffect(() => {
    fetchNetwork();
  }, [selectedUser]);

  const fetchNetwork = async () => {
    setLoading(true);
    try {
      let response;
      if (selectedUser) {
        response = await api.get(`/network/${selectedUser}?depth=2`);
      } else {
        response = await api.get("/network/full");
      }
      
      // Transform data for force graph
      const transformed = {
        nodes: response.data.nodes.map(node => ({
          id: node.id,
          color: node.color || (node.id === selectedUser ? '#ff0000' : '#00ff00'),
          size: node.id === selectedUser ? 10 : 5
        })),
        links: response.data.edges.map(edge => ({
          source: edge.source,
          target: edge.target,
          value: edge.weight || 1
        }))
      };
      
      setGraph(transformed);
    } catch (error) {
      console.error("Error fetching network:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="relative h-full">
      <ForceGraph2D
        ref={graphRef}
        graphData={graph}
        nodeLabel="id"
        nodeColor={node => node.color}
        nodeRelSize={6}
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={0.01}
        linkColor={() => 'rgba(255,255,255,0.2)'}
        nodeCanvasObject={(node, ctx, globalScale) => {
          const label = node.id;
          const fontSize = 12/globalScale;
          ctx.font = `${fontSize}px Sans-Serif`;
          ctx.fillStyle = node.color;
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.size || 5, 0, 2 * Math.PI);
          ctx.fill();
          ctx.fillStyle = 'white';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, node.x, node.y - 15);
        }}
        onNodeClick={node => {
          console.log('Node clicked:', node);
          // Highlight node
          graphRef.current.centerAt(node.x, node.y, 1000);
        }}
      />
      
      {graph.nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-400">
          No network data available
        </div>
      )}
    </div>
  );
}