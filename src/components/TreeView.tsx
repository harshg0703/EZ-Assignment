import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { GripVertical, ChevronRight, ChevronDown, Plus, Trash2, Edit2, Loader } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TreeNode, TreeNodeProps } from '../types/tree.types';
import { fetchChildNodes, initialTreeData } from '../data/mockData';
import { buildTree, canReparent, clamp, flatten, getSubtreeRange, INDENTATION, MAX_DEPTH, projectPlacement, regenerateIds } from '../utils/treeHelpers';



const TreeNodeComponent: React.FC<TreeNodeProps> = ({
  node,
  depth,
  onToggle,
  onAdd,
  onDelete,
  onEdit,
  onLoadChildren,
  isExpanded,
  hasChildren,
  projectedDepth,
  depthLetter,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [editValue, setEditValue] = useState(node.label);
  const [isLoading, setIsLoading] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: node.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const displayDepth = projectedDepth ?? depth;

  const handleToggle = async () => {
    if (node.hasChildren && !node.isLoaded && !isExpanded) {
      setIsLoading(true);
      await onLoadChildren(node.id);
      setIsLoading(false);
    }
    onToggle(node.id);
  };

  const handleEdit = () => {
    if (editValue.trim() && editValue !== node.label) {
      onEdit(node.id, editValue.trim());
    }
    setIsEditing(false);
  };

  const handleAddChild = (label: string) => {
    onAdd(node.id, label);
    setIsAddingChild(false);
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${node.label}" and all its children?`)) {
      onDelete(node.id);
    }
  };

  // Circle color based on depth
  const getNodeColor = (depth: number): string => {
    const colors = ['#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#F44336', '#00BCD4', '#8BC34A', '#FFC107'];
    return colors[depth % colors.length];
  };

  const nodeColor = getNodeColor(depth);

  return (
    <>
      <tr
        ref={setNodeRef}
        style={style}
        className={isDragging ? 'dragging' : ''}
      >
        <td style={{ paddingLeft: `${displayDepth * INDENTATION}px` }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px',
              borderRadius: '4px',
              backgroundColor: projectedDepth !== undefined ? '#e3f2fd' : 'transparent',
              border: projectedDepth !== undefined ? '2px dashed #2196F3' : 'none',
            }}
          >
            {/* Drag Handle */}
            <div
              {...attributes}
              {...listeners}
              style={{
                cursor: 'grab',
                padding: '4px',
                marginRight: '8px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <GripVertical size={16} color="#999" />
            </div>

            {/* Expand/Collapse Button */}
            <button
              onClick={handleToggle}
              disabled={!hasChildren || isLoading}
              style={{
                background: 'none',
                border: 'none',
                cursor: hasChildren ? 'pointer' : 'default',
                padding: '4px',
                marginRight: '8px',
                opacity: hasChildren ? 1 : 0.3,
              }}
            >
              {isLoading ? (
                <Loader size={16} className="animate-spin" />
              ) : isExpanded && hasChildren ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} style={{ opacity: hasChildren ? 1 : 0 }} />
              )}
            </button>

            {/* Node Icon */}
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: nodeColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                marginRight: '12px',
              }}
            >
              {depthLetter}
            </div>

            {/* Node Label or Edit Input */}
            {isEditing ? (
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleEdit();
                  if (e.key === 'Escape') setIsEditing(false);
                }}
                autoFocus
                style={{
                  padding: '4px 8px',
                  border: '1px solid #2196F3',
                  borderRadius: '4px',
                  fontSize: '14px',
                  marginRight: '8px',
                }}
              />
            ) : (
              <span
                onDoubleClick={() => setIsEditing(true)}
                style={{
                  fontSize: '14px',
                  cursor: 'text',
                  userSelect: 'none',
                  marginRight: '8px',
                }}
              >
                {node.label}
              </span>
            )}

            <span
              style={{
                fontSize: '12px',
                color: '#666',
              }}
            >
              {node.level}
            </span>

            {projectedDepth !== undefined && (
              <span
                style={{
                  fontSize: '11px',
                  color: '#2196F3',
                  marginLeft: '8px',
                  fontWeight: 'bold',
                }}
              >
                → Level {projectedDepth}
              </span>
            )}
          </div>

          {/* Add Child Input */}
          {isAddingChild && (
            <div style={{ marginLeft: `${(depth + 1) * INDENTATION}px`, marginTop: '8px' }}>
              <input
                type="text"
                placeholder="Enter child name"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    handleAddChild(e.currentTarget.value);
                  }
                  if (e.key === 'Escape') setIsAddingChild(false);
                }}
                onBlur={(e) => {
                  if (e.target.value.trim()) {
                    handleAddChild(e.target.value);
                  } else {
                    setIsAddingChild(false);
                  }
                }}
                autoFocus
                style={{
                  padding: '4px 8px',
                  border: '1px solid #4CAF50',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              />
            </div>
          )}
        </td>

        <td style={{ padding: '8px', textAlign: 'right' }}>
          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
            <button
              onClick={() => setIsAddingChild(true)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
              }}
              title="Add child"
            >
              <Plus size={16} color="#4CAF50" />
            </button>

            <button
              onClick={() => setIsEditing(true)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
              }}
              title="Edit"
            >
              <Edit2 size={16} color="#2196F3" />
            </button>

            <button
              onClick={handleDelete}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
              }}
              title="Delete"
            >
              <Trash2 size={16} color="#f44336" />
            </button>
          </div>
        </td>
      </tr>
    </>
  );
};

// Main TreeView Component
const TreeView: React.FC = () => {
  const [treeData, setTreeData] = useState<TreeNode[]>(initialTreeData);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['A']));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [projectedDepth, setProjectedDepth] = useState<number | undefined>(undefined);

  const overIdRef = useRef<string | null>(null);
  const offsetXRef = useRef(0);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const flat = useMemo(() => flatten(treeData), [treeData]);

  const parentMap = useMemo(() => {
    const m = new Map<string, string | null>();
    for (const f of flat) {
      m.set(f.id, f.parentId);
    }
    return m;
  }, [flat]);

  const visibleFlat = useMemo(() => {
    const collapsed: Record<string, boolean> = {};
    expandedNodes.forEach((id) => {
      const node = flat.find((f) => f.id === id);
      if (node && (!node.item.children || node.item.children.length === 0)) {
        collapsed[id] = true;
      }
    });

    const isHidden = (id: string): boolean => {
      let p = parentMap.get(id) || null;
      while (p) {
        if (!expandedNodes.has(p)) return true;
        p = parentMap.get(p) || null;
      }
      return false;
    };

    return flat.filter((f) => !isHidden(f.id));
  }, [flat, expandedNodes, parentMap]);

  const handleToggle = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  };

  const updateNodeInTree = useCallback(
    (nodes: TreeNode[], nodeId: string, updates: Partial<TreeNode>): TreeNode[] => {
      return nodes.map((node) => {
        if (node.id === nodeId) {
          return { ...node, ...updates };
        }
        if (node.children) {
          return { ...node, children: updateNodeInTree(node.children, nodeId, updates) };
        }
        return node;
      });
    },
    []
  );

  const handleAdd = useCallback(
    (parentId: string, label: string) => {
      const newNode: TreeNode = {
        id: `${parentId}-${Date.now()}`,
        label,
        level: 'Level A',
      };

      const addChild = (nodes: TreeNode[]): TreeNode[] => {
        return nodes.map((node) => {
          if (node.id === parentId) {
            return {
              ...node,
              children: [...(node.children || []), newNode],
              hasChildren: true,
              isLoaded: true,
            };
          }
          if (node.children) {
            return { ...node, children: addChild(node.children) };
          }
          return node;
        });
      };

      const updatedTree = addChild(treeData);
      const regeneratedTree = regenerateIds(updatedTree);
      setTreeData(regeneratedTree);

      // Find the new parent ID after regeneration
      const findNewParentId = (nodes: TreeNode[], oldId: string): string | null => {
        for (const node of nodes) {
          if (node.id === oldId || (oldId.includes('-') && node.id.startsWith(oldId.split('-')[0]))) {
            return node.id;
          }
          if (node.children) {
            const found = findNewParentId(node.children, oldId);
            if (found) return found;
          }
        }
        return null;
      };

      const newParentId = findNewParentId(regeneratedTree, parentId);
      if (newParentId) {
        setExpandedNodes((prev) => new Set(prev).add(newParentId));
      }
    },
    [treeData]
  );

  const handleDelete = useCallback(
    (nodeId: string) => {
      const deleteNode = (nodes: TreeNode[]): TreeNode[] => {
        return nodes
          .filter((node) => node.id !== nodeId)
          .map((node) => ({
            ...node,
            children: node.children ? deleteNode(node.children) : undefined,
          }));
      };

      const updatedTree = deleteNode(treeData);
      const regeneratedTree = regenerateIds(updatedTree);
      setTreeData(regeneratedTree);

      setExpandedNodes((prev) => {
        const newSet = new Set(prev);
        newSet.delete(nodeId);
        return newSet;
      });
    },
    [treeData]
  );

  const handleEdit = useCallback(
    (nodeId: string, newLabel: string) => {
      setTreeData(updateNodeInTree(treeData, nodeId, { label: newLabel }));
    },
    [treeData, updateNodeInTree]
  );

  const handleLoadChildren = useCallback(async (nodeId: string) => {
    const children = await fetchChildNodes(nodeId);

    setTreeData((prevData) => {
      const loadChildren = (nodes: TreeNode[]): TreeNode[] => {
        return nodes.map((node) => {
          if (node.id === nodeId) {
            return { ...node, children, isLoaded: true };
          }
          if (node.children) {
            return { ...node, children: loadChildren(node.children) };
          }
          return node;
        });
      };
      const updatedTree = loadChildren(prevData);
      return regenerateIds(updatedTree);
    });
  }, []);

  const handleDragStart = useCallback((e: any) => {
    setActiveId(String(e.active.id));
    setProjectedDepth(undefined);
  }, []);

  const handleDragMove = useCallback(
    (e: any) => {
      overIdRef.current = e.over ? String(e.over.id) : null;
      offsetXRef.current = e.delta.x;

      if (activeId && e.over) {
        const activeItem = flat.find((f) => f.id === activeId);
        if (activeItem) {
          const dragDepth = Math.round(e.delta.x / INDENTATION);
          const nextDepth = clamp(activeItem.depth + dragDepth, 0, MAX_DEPTH);
          setProjectedDepth(nextDepth);
        }
      }
    },
    [activeId, flat]
  );

  const handleDragEnd = useCallback(
    (e: any) => {
      const active = String(e.active.id);
      const over = e.over ? String(e.over.id) : overIdRef.current;

      if (!over || active === over) {
        setActiveId(null);
        setProjectedDepth(undefined);
        overIdRef.current = null;
        offsetXRef.current = 0;
        return;
      }

      const activeIndexFull = flat.findIndex((i) => i.id === active);
      const overIndexFull = flat.findIndex((i) => i.id === over);

      if (activeIndexFull === -1 || overIndexFull === -1) {
        setActiveId(null);
        setProjectedDepth(undefined);
        return;
      }

      const { start, end } = getSubtreeRange(flat, activeIndexFull);
      const block = flat.slice(start, end);
      const blockRoot = block[0];

      const withoutBlock = [...flat.slice(0, start), ...flat.slice(end)];
      const overIndexNoBlock = withoutBlock.findIndex((i) => i.id === over);

      if (overIndexNoBlock === -1) {
        setActiveId(null);
        setProjectedDepth(undefined);
        return;
      }

      let insertIndex = overIndexNoBlock;
      if (overIndexFull > activeIndexFull) {
        insertIndex = overIndexNoBlock + 1;
      }

      insertIndex = Math.max(0, Math.min(insertIndex, withoutBlock.length));

      const projection = projectPlacement(withoutBlock, blockRoot, insertIndex, offsetXRef.current);

      const allowed = canReparent(blockRoot.id, projection.parentId, flat);
      const depthDelta = allowed ? projection.depth - blockRoot.depth : 0;

      const updatedBlock = block.map((f, idx) => ({
        ...f,
        depth: clamp(f.depth + depthDelta, 0, MAX_DEPTH),
        parentId: idx === 0 && allowed ? projection.parentId : f.parentId,
      }));

      const newFlat = [
        ...withoutBlock.slice(0, projection.insertIndex),
        ...updatedBlock,
        ...withoutBlock.slice(projection.insertIndex),
      ];

      // Rebuild tree and regenerate IDs based on hierarchy
      const rebuiltTree = buildTree(newFlat);
      const regeneratedTree = regenerateIds(rebuiltTree);

      setTreeData(regeneratedTree);

      setActiveId(null);
      setProjectedDepth(undefined);
      overIdRef.current = null;
      offsetXRef.current = 0;
    },
    [flat]
  );

  const activeItem = useMemo(
    () => (activeId ? visibleFlat.find((f) => f.id === activeId)?.item : null),
    [activeId, visibleFlat]
  );

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '900px' }}>
      <h1 style={{ marginBottom: '20px', fontSize: '24px', textAlign: 'center' }}>
        Tree View Structure
      </h1>
      <div
        style={{
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '16px',
          backgroundColor: '#fafafa',
        }}
      >

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragMove={handleDragMove}
          onDragEnd={handleDragEnd}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <SortableContext items={visibleFlat.map((f) => f.id)} strategy={verticalListSortingStrategy}>
                {visibleFlat.map((node) => (
                  <TreeNodeComponent
                    key={node.id}
                    node={node.item}
                    depth={node.depth}
                    onToggle={handleToggle}
                    onAdd={handleAdd}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                    onLoadChildren={handleLoadChildren}
                    isExpanded={expandedNodes.has(node.id)}
                    hasChildren={(node.item.children?.length || 0) > 0 || !!node.item.hasChildren}
                    projectedDepth={activeId === node.id ? projectedDepth : undefined}
                    depthLetter={String.fromCharCode(65 + node.depth)}
                  />
                ))}
              </SortableContext>
            </tbody>
          </table>

          <DragOverlay>
            {activeItem ? (
              <div
                style={{
                  padding: '12px 16px',
                  backgroundColor: 'white',
                  border: '2px solid #2196F3',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <GripVertical size={16} color="#999" />
                <span style={{ fontWeight: 500 }}>{activeItem.label}</span>
                {projectedDepth !== undefined && (
                  <span
                    style={{
                      fontSize: '12px',
                      color: '#2196F3',
                      fontWeight: 'bold',
                    }}
                  >
                    → Level {projectedDepth}
                  </span>
                )}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
};

export default TreeView;