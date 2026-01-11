export interface TreeNodeProps {
  node: TreeNode;
  depth: number;
  onToggle: (nodeId: string) => void;
  onAdd: (parentId: string, label: string) => void;
  onDelete: (nodeId: string) => void;
  onEdit: (nodeId: string, newLabel: string) => void;
  onLoadChildren: (nodeId: string) => void;
  isExpanded: boolean;
  hasChildren: boolean;
  projectedDepth?: number;
  depthLetter: string;
}
export interface TreeNode {
  id: string;
  label: string;
  level: string;
  children?: TreeNode[];
  hasChildren?: boolean;
  isLoaded?: boolean;
}

export interface FlatNode {
  id: string;
  item: TreeNode;
  depth: number;
  parentId: string | null;
}