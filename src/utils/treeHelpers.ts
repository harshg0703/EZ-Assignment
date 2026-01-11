import { FlatNode, TreeNode } from "../types/tree.types";

export const INDENTATION = 40;
export const MAX_DEPTH = 10;



export function flatten(tree: TreeNode[], parentId: string | null = null, depth = 0): FlatNode[] {
  return tree.reduce<FlatNode[]>((acc, item) => {
    acc.push({ id: item.id, item, depth, parentId });
    if (item.children && item.children.length > 0) {
      acc.push(...flatten(item.children, item.id, depth + 1));
    }
    return acc;
  }, []);
}

export function buildTree(flatNodes: FlatNode[]): TreeNode[] {
  const nodeMap = new Map<string, TreeNode>();
  const rootNodes: TreeNode[] = [];

  flatNodes.forEach((flat) => {
    nodeMap.set(flat.id, { ...flat.item, children: [] });
  });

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

  const cleanChildren = (nodes: TreeNode[]): TreeNode[] => {
    return nodes.map((node) => ({
      ...node,
      children: node.children && node.children.length > 0 ? cleanChildren(node.children) : undefined,
    }));
  };

  return cleanChildren(rootNodes);
}

export function getSubtreeRange(flat: FlatNode[], index: number): { start: number; end: number } {
  const node = flat[index];
  let end = index + 1;
  while (end < flat.length && flat[end].depth > node.depth) {
    end++;
  }
  return { start: index, end };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function regenerateIds(nodes: TreeNode[], depth = 0, parentPrefix = ''): TreeNode[] {
  const getLevelLetter = (depth: number): string => {
    return String.fromCharCode(65 + depth);
  };

  return nodes.map((node, index) => {
    let newId: string;

    if (depth === 0) {
      // Root level: unique IDs but all show as "Level A"
      newId = `${getLevelLetter(depth)}-${index}-${Date.now()}`;
    } else {
      // Child nodes: hierarchical IDs
      newId = `${parentPrefix}-${getLevelLetter(depth)}-${index}`;
    }

    return {
      ...node,
      id: newId,
      // Preserve existing label if it's custom, otherwise use "Level A"
      label: node.label || 'Level A',
      level: 'Level A',
      children: node.children ? regenerateIds(node.children, depth + 1, newId) : undefined,
    };
  });
}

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

  return { depth: projectedDepth, parentId, insertIndex: overIndex };
}

export function canReparent(draggedId: string, targetParentId: string | null, flat: FlatNode[]): boolean {
  if (draggedId === targetParentId) return false;

  const isDescendant = (parentId: string, childId: string | null): boolean => {
    if (childId === null) return false;
    if (parentId === childId) return true;
    const child = flat.find((f) => f.id === childId);
    if (!child) return false;
    return isDescendant(parentId, child.parentId);
  };

  return !isDescendant(draggedId, targetParentId);
}
