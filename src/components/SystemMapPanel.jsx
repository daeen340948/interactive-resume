import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { systemMap } from "../data/content";

const nodeTypeClass = {
  tool: "node--tool",
  method: "node--method",
  outcome: "node--outcome",
  proof: "node--proof",
};

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function signalLabel(confidence) {
  if (confidence >= 0.9) return "Core operating principle";
  if (confidence >= 0.84) return "Applied system pattern";
  if (confidence >= 0.78) return "Reliable practice";
  return "Emerging layer";
}

export default function SystemMapPanel() {
  const [cursor, setCursor] = useState({ x: 50, y: 50 });
  const [activeNodeId, setActiveNodeId] = useState(systemMap.nodes[0].id);
  const [hoveredNodeId, setHoveredNodeId] = useState(null);

  const nodeById = useMemo(() => {
    const lookup = new Map();
    systemMap.nodes.forEach((node) => lookup.set(node.id, node));
    return lookup;
  }, []);

  const highlightedNodeId = hoveredNodeId || activeNodeId;
  const highlightedNode = nodeById.get(highlightedNodeId) || systemMap.nodes[0];

  const getOffset = (node) => {
    const d = Math.max(1, distance(node, cursor));
    const magnet = Math.max(0, 1 - d / 52) * node.confidence * 10;
    return {
      x: ((cursor.x - node.x) / d) * magnet,
      y: ((cursor.y - node.y) / d) * magnet,
    };
  };

  const handleMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    setCursor({ x, y });
  };

  return (
    <div className="system-map glass-panel" onMouseMove={handleMove} onMouseLeave={() => setCursor({ x: 50, y: 50 })}>
      <div className="system-map__canvas" aria-hidden="true">
        <svg className="system-map__edges" viewBox="0 0 100 100" preserveAspectRatio="none">
          {systemMap.edges.map(([fromId, toId]) => {
            const from = nodeById.get(fromId);
            const to = nodeById.get(toId);
            if (!from || !to) return null;

            const emphasized = fromId === highlightedNodeId || toId === highlightedNodeId;
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2 - (emphasized ? 7.5 : 3.5);
            const d = `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;

            return (
              <motion.path
                key={`${fromId}-${toId}`}
                d={d}
                className={`system-map__edge ${emphasized ? "is-emphasized" : ""}`.trim()}
                initial={{ pathLength: 0.4, opacity: 0.22 }}
                animate={{
                  pathLength: emphasized ? 1 : 0.72,
                  opacity: emphasized ? 0.95 : 0.24,
                }}
                transition={{ type: "spring", stiffness: 150, damping: 24 }}
              />
            );
          })}
        </svg>

        <div className="system-map__nodes">
          {systemMap.nodes.map((node) => {
            const offset = getOffset(node);
            const isHighlighted = node.id === highlightedNodeId;
            const className = nodeTypeClass[node.type] || "";

            return (
              <motion.button
                key={node.id}
                type="button"
                className={`system-node ${className} ${isHighlighted ? "is-highlighted" : ""}`.trim()}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                animate={{
                  x: offset.x,
                  y: offset.y,
                  scale: isHighlighted ? 1.08 : 1,
                  opacity: isHighlighted ? 1 : 0.92,
                }}
                transition={{ type: "spring", stiffness: 220, damping: 20, mass: 0.6 }}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                onFocus={() => setHoveredNodeId(node.id)}
                onBlur={() => setHoveredNodeId(null)}
                onClick={() => setActiveNodeId(node.id)}
                aria-pressed={node.id === activeNodeId}
                aria-label={`${node.label} node`}
              >
                <span className="system-node__dot" />
                <span className="system-node__label">{node.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <motion.div
        key={highlightedNode.id}
        className="system-map__detail"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
        <p className="system-map__detail-label">{systemMap.detailLabel}</p>
        <h3>{highlightedNode.label}</h3>
        <p>{highlightedNode.summary}</p>
        <p className="system-map__signal">Evidence signal: {signalLabel(highlightedNode.confidence)}</p>
        <ul>
          {highlightedNode.receipts.map((receipt) => (
            <li key={receipt}>{receipt}</li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
