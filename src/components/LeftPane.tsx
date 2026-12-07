"use client";

import { useEffect, useState } from "react";
import { ReactFlow, Node, Edge, Background, Controls } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useStore } from "@/store/useStore";
import { skills, projectSkillMap } from "@/content/skills";

export default function LeftPane() {
  const { selectedProject } = useStore();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  // Build skill nodes in a circular layout
  useEffect(() => {
    const centerX = 400;
    const centerY = 300;
    const radius = 200;
    const angleStep = (2 * Math.PI) / skills.length;

    const skillNodes: Node[] = skills.map((skill, i) => {
      const angle = i * angleStep;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);

      const isHighlighted =
        selectedProject && projectSkillMap[selectedProject]?.includes(skill.id);

      return {
        id: skill.id,
        type: "default",
        position: { x, y },
        data: {
          label: skill.name,
        },
        style: {
          background: isHighlighted ? "var(--accent)" : "var(--panel)",
          color: isHighlighted ? "var(--bg)" : "var(--text)",
          border: `1px solid ${isHighlighted ? "var(--accent)" : "var(--line)"}`,
          padding: "8px 12px",
          borderRadius: "4px",
          fontSize: "12px",
          fontFamily: "var(--font-jetbrains)",
          boxShadow: isHighlighted ? "0 0 12px rgba(62, 230, 196, 0.5)" : "none",
          transition: "all 0.3s ease",
        },
      };
    });

    // Build edges between project skills
    const skillEdges: Edge[] = [];
    if (selectedProject && projectSkillMap[selectedProject]) {
      const projectSkills = projectSkillMap[selectedProject];
      for (let i = 0; i < projectSkills.length - 1; i++) {
        skillEdges.push({
          id: `${projectSkills[i]}-${projectSkills[i + 1]}`,
          source: projectSkills[i],
          target: projectSkills[i + 1],
          type: "default",
          animated: true,
          style: { stroke: "var(--accent)", strokeWidth: 2 },
        });
      }
    }

    setNodes(skillNodes);
    setEdges(skillEdges);
  }, [selectedProject, setNodes, setEdges]);

  return (
    <div className="w-1/4 bg-panel relative" role="region" aria-label="Skills architecture map">
      <div className="absolute top-4 left-4 z-10 text-xs text-muted">
        {selectedProject ? "Project Architecture" : "Technology Stack"}
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        attributionPosition="bottom-left"
        className="bg-panel"
        proOptions={{ hideAttribution: true }}
      >
        <Background color="var(--line)" gap={16} size={1} />
        <Controls
          style={{
            background: "var(--panel)",
            border: "1px solid var(--line)",
          }}
        />
      </ReactFlow>
    </div>
  );
}
