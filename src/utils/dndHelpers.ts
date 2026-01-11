import { TreeNode } from '../types/tree.types';

export const INDENTATION = 40; // pixels per level
export const MAX_DEPTH = 10;

export interface FlatNode {
  id: string;
  item: TreeNode;
  depth: number;
  parentId: string | null;
  index: number;
}

// Flatten tree to array with depth info
export function flatten(
  tree: TreeNode[],
  parentId: string | null = null,
  depth = 0
): FlatNode[] {
  return tree.reduce<FlatNode[]>((acc, item, index) => {
    acc.push({
      id: item.id,
      item,
      depth,
      parentId,
      index,
    });

    if (item.children && item.children.length > 0) {
      acc.push(...flatten(item.children, item.id, depth + 1));
    }

    return acc;
  }, []);
}

// Rebuild tree from flat array
export function buildTree(flatNodes: FlatNode[]): TreeNode[] {
  const nodeMap = new Map<string, TreeNode>();
  const rootNodes: TreeNode[] = [];

  // Create all nodes
  flatNodes.forEach((flat) => {
    nodeMap.set(flat.id, { ...flat.item, children: [] });
  });

  // Build tree structure
  flatNodes.forEach((flat) => {
    const node = nodeMap.get(flat.id)!;
    
    if (flat.parentId === null) {
      rootNodes.push(node);
    } else {
      const parent = nodeMap.get(flat.parentId);
      if (parent) {
        if (!parent.children) parent.children = [];
        parent.children.push(node);
      }
    }
  });

  // Clean up empty children arrays
  const cleanChildren = (nodes: TreeNode[]): TreeNode[] => {
    return nodes.map(node => ({
      ...node,
      children: node.children && node.children.length > 0 
        ? cleanChildren(node.children) 
        : undefined,
    }));
  };

  return cleanChildren(rootNodes);
}

// Get subtree range (for moving entire subtrees)
export function getSubtreeRange(
  flat: FlatNode[],
  index: number
): { start: number; end: number } {
  const node = flat[index];
  let end = index + 1;

  while (end < flat.length && flat[end].depth > node.depth) {
    end++;
  }

  return { start: index, end };
}

// Clamp value between min and max
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// Project where a node will be placed based on mouse position
export function projectPlacement(
  flatNodes: FlatNode[],
  activeNode: FlatNode,
  overIndex: number,
  offsetX: number
): { depth: number; parentId: string | null; insertIndex: number } {
  const dragDepth = Math.round(offsetX / INDENTATION);
  
  if (overIndex === 0) {
    return { depth: 0, parentId: null, insertIndex: 0 };
  }

  const overNode = flatNodes[overIndex - 1];
  let projectedDepth = clamp(overNode.depth + dragDepth, 0, MAX_DEPTH);

  // Find valid parent at projected depth
  let parentId: string | null = null;
  
  for (let i = overIndex - 1; i >= 0; i--) {
    if (flatNodes[i].depth < projectedDepth) {
      parentId = flatNodes[i].id;
      projectedDepth = flatNodes[i].depth + 1;
      break;
    } else if (flatNodes[i].depth === projectedDepth) {
      parentId = flatNodes[i].parentId;
      break;
    }
  }

  return {
    depth: projectedDepth,
    parentId,
    insertIndex: overIndex,
  };
}

// Check if reparenting is allowed
export function canReparent(
  draggedId: string,
  targetParentId: string | null,
  flat: FlatNode[]
): boolean {
  if (draggedId === targetParentId) return false;

  // Check if target is a descendant of dragged
  const isDescendant = (parentId: string, childId: string | null): boolean => {
    if (childId === null) return false;
    if (parentId === childId) return true;

    const child = flat.find(f => f.id === childId);
    if (!child) return false;

    return isDescendant(parentId, child.parentId);
  };

  return !isDescendant(draggedId, targetParentId);
}

// Insert block of nodes at specified index
export function insertBlock(
  flatNodes: FlatNode[],
  block: FlatNode[],
  insertIndex: number
): FlatNode[] {
  return [
    ...flatNodes.slice(0, insertIndex),
    ...block,
    ...flatNodes.slice(insertIndex),
  ];
}