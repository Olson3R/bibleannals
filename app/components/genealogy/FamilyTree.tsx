'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { FamilyTreeNodeComponent } from './FamilyTreeNode';
import { FamilyTreeControls } from './FamilyTreeControls';
import type { FamilyTreeData, FamilyTreeNode } from '../../utils/genealogy-transformer';
import type { BiblicalPerson } from '../../types/biblical';

interface FamilyTreeProps {
  treeData: FamilyTreeData;
  onNodeClick?: (person: BiblicalPerson) => void;
  persons: BiblicalPerson[];
  className?: string;
}

type LayoutType = 'vertical' | 'horizontal' | 'radial';

export function FamilyTree({
  treeData,
  onNodeClick,
  persons,
  className = '',
}: FamilyTreeProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showDates, setShowDates] = useState(true);
  const [layoutType, setLayoutType] = useState<LayoutType>('vertical');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [visibleNodes, setVisibleNodes] = useState<Map<string, FamilyTreeNode>>(new Map());
  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPosition, setLastPanPosition] = useState({ x: 0, y: 0 });
  
  // Create person lookup map
  const personMap = useMemo(() => {
    const map = new Map<string, BiblicalPerson>();
    persons.forEach(person => {
      map.set(person.id, person);
    });
    return map;
  }, [persons]);
  
  // Layout nodes function
  const layoutNodes = useCallback((nodes: Map<string, FamilyTreeNode>, type: LayoutType) => {
    const nodeArray = Array.from(nodes.values());
    
    if (type === 'vertical') {
      // Group nodes by generation
      const generationGroups = new Map<number, FamilyTreeNode[]>();
      nodeArray.forEach(node => {
        const group = generationGroups.get(node.generation) || [];
        group.push(node);
        generationGroups.set(node.generation, group);
      });
      
      // Position nodes
      generationGroups.forEach((group, generation) => {
        const y = 100 + generation * 120;
        const spacing = dimensions.width / (group.length + 1);
        
        group.forEach((node, index) => {
          node.x = spacing * (index + 1);
          node.y = y;
        });
      });
    } else if (type === 'horizontal') {
      // Similar to vertical but swap x and y
      const generationGroups = new Map<number, FamilyTreeNode[]>();
      nodeArray.forEach(node => {
        const group = generationGroups.get(node.generation) || [];
        group.push(node);
        generationGroups.set(node.generation, group);
      });
      
      generationGroups.forEach((group, generation) => {
        const x = 100 + generation * 150;
        const spacing = dimensions.height / (group.length + 1);
        
        group.forEach((node, index) => {
          node.x = x;
          node.y = spacing * (index + 1);
        });
      });
    } else if (type === 'radial') {
      // Radial layout
      const centerX = dimensions.width / 2;
      const centerY = dimensions.height / 2;
      const radiusStep = 100;
      
      const generationGroups = new Map<number, FamilyTreeNode[]>();
      nodeArray.forEach(node => {
        const group = generationGroups.get(node.generation) || [];
        group.push(node);
        generationGroups.set(node.generation, group);
      });
      
      generationGroups.forEach((group, generation) => {
        const radius = radiusStep * (generation + 1);
        const angleStep = (2 * Math.PI) / group.length;
        
        group.forEach((node, index) => {
          const angle = angleStep * index;
          node.x = centerX + radius * Math.cos(angle);
          node.y = centerY + radius * Math.sin(angle);
        });
      });
    }
  }, [dimensions]);

  // Update visible nodes based on expansion state
  useEffect(() => {
    const newVisibleNodes = new Map<string, FamilyTreeNode>();
    
    const addVisibleNodes = (nodeId: string, depth = 0, maxDepth = 10) => {
      if (depth > maxDepth) return;
      
      const node = treeData.nodes.get(nodeId);
      if (!node) return;
      
      newVisibleNodes.set(nodeId, node);
      
      if (node.isExpanded) {
        node.children.forEach(childId => {
          addVisibleNodes(childId, depth + 1, maxDepth);
        });
      }
    };
    
    // Start from root nodes
    treeData.rootIds.forEach(rootId => {
      addVisibleNodes(rootId);
    });
    
    // Layout nodes based on type
    layoutNodes(newVisibleNodes, layoutType);
    setVisibleNodes(newVisibleNodes);
  }, [treeData, layoutType, layoutNodes]);
  
  const handleNodeClick = useCallback((nodeId: string) => {
    setSelectedNodeId(nodeId);
    const person = personMap.get(nodeId);
    if (person && onNodeClick) {
      onNodeClick(person);
    }
  }, [personMap, onNodeClick]);
  
  const handleToggleExpand = useCallback((nodeId: string) => {
    const node = treeData.nodes.get(nodeId);
    if (node) {
      node.isExpanded = !node.isExpanded;
      // Force re-render
      setVisibleNodes(new Map(visibleNodes));
    }
  }, [treeData, visibleNodes]);
  
  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.2, 0.3));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };
  
  // Panning event handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only start panning on left click and if we're not clicking on an interactive element
    if (e.button === 0) {
      const target = e.target as Element;
      const isInteractiveElement = target.closest('g[role="button"], button, [data-interactive="true"]');
      
      if (!isInteractiveElement) {
        setIsPanning(true);
        setLastPanPosition({ x: e.clientX, y: e.clientY });
        e.preventDefault();
      }
    }
  }, []);
  
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      const deltaX = e.clientX - lastPanPosition.x;
      const deltaY = e.clientY - lastPanPosition.y;
      
      setPan(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }));
      
      setLastPanPosition({ x: e.clientX, y: e.clientY });
      e.preventDefault();
    }
  }, [isPanning, lastPanPosition]);
  
  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);
  
  // Touch event handlers for mobile
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      setIsPanning(true);
      setLastPanPosition({ x: touch.clientX, y: touch.clientY });
      e.preventDefault();
    }
  }, []);
  
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (isPanning && e.touches.length === 1) {
      const touch = e.touches[0];
      const deltaX = touch.clientX - lastPanPosition.x;
      const deltaY = touch.clientY - lastPanPosition.y;
      
      setPan(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }));
      
      setLastPanPosition({ x: touch.clientX, y: touch.clientY });
      e.preventDefault();
    }
  }, [isPanning, lastPanPosition]);
  
  const handleTouchEnd = useCallback(() => {
    setIsPanning(false);
  }, []);
  
  // Mouse wheel zoom handler
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom(prev => Math.max(0.3, Math.min(3, prev * delta)));
  }, []);
  
  // Handle container resize
  useEffect(() => {
    const handleResize = () => {
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        setDimensions({ width: rect.width, height: rect.height });
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Global mouse event listeners for panning
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isPanning) {
        const deltaX = e.clientX - lastPanPosition.x;
        const deltaY = e.clientY - lastPanPosition.y;
        
        setPan(prev => ({
          x: prev.x + deltaX,
          y: prev.y + deltaY
        }));
        
        setLastPanPosition({ x: e.clientX, y: e.clientY });
        e.preventDefault();
      }
    };
    
    const handleGlobalMouseUp = () => {
      setIsPanning(false);
    };
    
    if (isPanning) {
      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);
      document.body.style.cursor = 'grabbing';
    } else {
      document.body.style.cursor = '';
    }
    
    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
      document.body.style.cursor = '';
    };
  }, [isPanning, lastPanPosition]);
  
  // Render connections between nodes
  const renderConnections = () => {
    const connections: JSX.Element[] = [];
    
    visibleNodes.forEach(node => {
      // Draw lines to children
      node.children.forEach(childId => {
        const childNode = visibleNodes.get(childId);
        if (childNode && node.x && node.y && childNode.x && childNode.y) {
          connections.push(
            <line
              key={`${node.id}-${childId}`}
              x1={node.x}
              y1={node.y + 25}
              x2={childNode.x}
              y2={childNode.y - 25}
              stroke="#9ca3af"
              strokeWidth={1}
              strokeDasharray={childNode.isExpanded ? undefined : "5,5"}
            />
          );
        }
      });
      
      // Draw lines to spouses
      node.spouses.forEach(spouseId => {
        const spouseNode = visibleNodes.get(spouseId);
        if (spouseNode && node.x && node.y && spouseNode.x && spouseNode.y) {
          // Only draw if node.id < spouseId to avoid duplicates
          if (node.id < spouseId) {
            connections.push(
              <line
                key={`spouse-${node.id}-${spouseId}`}
                x1={node.x + 60}
                y1={node.y}
                x2={spouseNode.x - 60}
                y2={spouseNode.y}
                stroke="#ec4899"
                strokeWidth={2}
                strokeDasharray="2,2"
              />
            );
          }
        }
      });
    });
    
    return connections;
  };
  
  return (
    <div className={`relative bg-white dark:bg-gray-900 rounded-lg shadow-lg ${className}`}>
      <FamilyTreeControls
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetView={handleResetView}
        onToggleDates={() => setShowDates(!showDates)}
        onLayoutChange={setLayoutType}
        currentLayout={layoutType}
        showDates={showDates}
      />
      
      <svg
        ref={svgRef}
        className="w-full h-full select-none"
        style={{ 
          minHeight: '600px',
          cursor: isPanning ? 'grabbing' : 'grab'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {renderConnections()}
          
          {Array.from(visibleNodes.values()).map(node => (
            <FamilyTreeNodeComponent
              key={node.id}
              node={node}
              onClick={handleNodeClick}
              onToggleExpand={handleToggleExpand}
              isSelected={node.id === selectedNodeId}
              showDates={showDates}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}