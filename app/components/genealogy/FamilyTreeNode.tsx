'use client';

import { motion } from 'framer-motion';
import type { FamilyTreeNode } from '../../utils/genealogy-transformer';

interface FamilyTreeNodeProps {
  node: FamilyTreeNode;
  onClick: (nodeId: string) => void;
  onToggleExpand: (nodeId: string) => void;
  isSelected: boolean;
  showDates: boolean;
}

export function FamilyTreeNodeComponent({
  node,
  onClick,
  onToggleExpand,
  isSelected,
  showDates,
}: FamilyTreeNodeProps) {
  const hasChildren = node.children.length > 0;
  const lifespan = showDates && (node.birthDate || node.deathDate)
    ? `${node.birthDate || '?'} - ${node.deathDate || '?'}`
    : null;
  
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      data-interactive="true"
    >
      <rect
        x={node.x! - 60}
        y={node.y! - 25}
        width={120}
        height={50}
        rx={5}
        fill={isSelected ? '#3b82f6' : node.color || '#e5e7eb'}
        stroke={isSelected ? '#1d4ed8' : '#9ca3af'}
        strokeWidth={isSelected ? 2 : 1}
        className="cursor-pointer transition-all hover:fill-opacity-80"
        onClick={() => onClick(node.id)}
      />
      
      <text
        x={node.x}
        y={node.y! - 5}
        textAnchor="middle"
        className="pointer-events-none select-none"
        fill={isSelected ? 'white' : '#111827'}
        fontSize="12"
        fontWeight="500"
      >
        {node.name}
      </text>
      
      {lifespan && (
        <text
          x={node.x}
          y={node.y! + 10}
          textAnchor="middle"
          className="pointer-events-none select-none"
          fill={isSelected ? '#e5e7eb' : '#6b7280'}
          fontSize="10"
        >
          {lifespan}
        </text>
      )}
      
      {hasChildren && (
        <circle
          cx={node.x}
          cy={node.y! + 25}
          r={8}
          fill={node.isExpanded ? '#10b981' : '#f59e0b'}
          stroke="white"
          strokeWidth={2}
          className="cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand(node.id);
          }}
        >
          <title>{node.isExpanded ? 'Collapse' : 'Expand'}</title>
        </circle>
      )}
      
      {hasChildren && (
        <text
          x={node.x}
          y={node.y! + 29}
          textAnchor="middle"
          className="pointer-events-none select-none"
          fill="white"
          fontSize="12"
          fontWeight="bold"
        >
          {node.isExpanded ? '−' : '+'}
        </text>
      )}
    </motion.g>
  );
}