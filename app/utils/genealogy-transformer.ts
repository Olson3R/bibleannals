import type { BiblicalPerson } from '../types/biblical';

export interface FamilyTreeNode {
  id: string;
  name: string;
  generation: number;
  parents: string[];
  children: string[];
  spouses: string[];
  birthDate?: string;
  deathDate?: string;
  isExpanded: boolean;
  x?: number;
  y?: number;
  color?: string;
}

export interface FamilyTreeData {
  nodes: Map<string, FamilyTreeNode>;
  rootIds: string[];
  maxGeneration: number;
  minGeneration: number;
}

export function transformToFamilyTree(
  persons: BiblicalPerson[],
  focusPersonId?: string
): FamilyTreeData {
  const nodes = new Map<string, FamilyTreeNode>();
  const personMap = new Map<string, BiblicalPerson>();
  
  // Create person lookup map
  persons.forEach(person => {
    personMap.set(person.id, person);
  });
  
  // Create nodes for all persons
  persons.forEach(person => {
    const node: FamilyTreeNode = {
      id: person.id,
      name: person.name,
      generation: 0,
      parents: person.parents || [],
      children: [],
      spouses: person.spouses || [],
      birthDate: person.birth_date,
      deathDate: person.death_date,
      isExpanded: false,
    };
    nodes.set(person.id, node);
  });
  
  // Build children relationships
  nodes.forEach(node => {
    node.parents.forEach(parentId => {
      const parentNode = nodes.get(parentId);
      if (parentNode && !parentNode.children.includes(node.id)) {
        parentNode.children.push(node.id);
      }
    });
  });
  
  // Calculate generations
  const calculateGeneration = (nodeId: string, visited = new Set<string>()): number => {
    if (visited.has(nodeId)) return 0;
    visited.add(nodeId);
    
    const node = nodes.get(nodeId);
    if (!node) return 0;
    
    if (node.generation !== 0) return node.generation;
    
    // Check for available parents in the dataset
    const availableParents = node.parents.filter(parentId => nodes.has(parentId));
    
    if (availableParents.length === 0) {
      node.generation = 0;
      return 0;
    }
    
    const parentGenerations = availableParents.map(parentId => 
      calculateGeneration(parentId, visited)
    );
    node.generation = Math.max(...parentGenerations) + 1;
    
    return node.generation;
  };
  
  // Calculate all generations
  nodes.forEach((_, nodeId) => {
    calculateGeneration(nodeId);
  });
  
  // Find root nodes (those with no parents OR whose parents aren't in the dataset)
  const rootIds = Array.from(nodes.keys()).filter(nodeId => {
    const node = nodes.get(nodeId);
    if (!node) return false;
    
    // No parents = definitely a root
    if (node.parents.length === 0) return true;
    
    // Parents defined but none exist in current dataset = treat as root
    const availableParents = node.parents.filter(parentId => nodes.has(parentId));
    return availableParents.length === 0;
  });
  
  // Expand root nodes by default so tree is visible
  rootIds.forEach(rootId => {
    const rootNode = nodes.get(rootId);
    if (rootNode) {
      rootNode.isExpanded = true;
      // Also expand their immediate children for better initial view
      rootNode.children.forEach(childId => {
        const childNode = nodes.get(childId);
        if (childNode) {
          childNode.isExpanded = true;
        }
      });
    }
  });
  
  // If focus person specified, expand path to them
  if (focusPersonId) {
    expandPathToNode(nodes, focusPersonId);
  }
  
  // Calculate min and max generations
  let minGeneration = 0;
  let maxGeneration = 0;
  nodes.forEach(node => {
    minGeneration = Math.min(minGeneration, node.generation);
    maxGeneration = Math.max(maxGeneration, node.generation);
  });
  
  return {
    nodes,
    rootIds,
    maxGeneration,
    minGeneration,
  };
}

export function expandPathToNode(nodes: Map<string, FamilyTreeNode>, nodeId: string) {
  const node = nodes.get(nodeId);
  if (!node) return;
  
  // Expand the node itself
  node.isExpanded = true;
  
  // Expand all ancestors
  node.parents.forEach(parentId => {
    expandPathToNode(nodes, parentId);
  });
}

export function getDescendants(
  nodes: Map<string, FamilyTreeNode>,
  nodeId: string,
  maxDepth: number = Infinity
): string[] {
  const descendants: string[] = [];
  const visited = new Set<string>();
  
  const traverse = (id: string, depth: number) => {
    if (depth > maxDepth || visited.has(id)) return;
    visited.add(id);
    
    const node = nodes.get(id);
    if (!node) return;
    
    node.children.forEach(childId => {
      descendants.push(childId);
      traverse(childId, depth + 1);
    });
  };
  
  traverse(nodeId, 0);
  return descendants;
}

export function getAncestors(
  nodes: Map<string, FamilyTreeNode>,
  nodeId: string,
  maxDepth: number = Infinity
): string[] {
  const ancestors: string[] = [];
  const visited = new Set<string>();
  
  const traverse = (id: string, depth: number) => {
    if (depth > maxDepth || visited.has(id)) return;
    visited.add(id);
    
    const node = nodes.get(id);
    if (!node) return;
    
    node.parents.forEach(parentId => {
      ancestors.push(parentId);
      traverse(parentId, depth + 1);
    });
  };
  
  traverse(nodeId, 0);
  return ancestors;
}