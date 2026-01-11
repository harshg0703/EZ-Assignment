import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronRight, ChevronDown, Plus, Trash2, Edit2, Loader, GripVertical } from 'lucide-react';

interface TreeNode {
  id: string;
  label: string;
  level: string;
  children?: TreeNode[];
  hasChildren?: boolean;
  isLoaded?: boolean;
}

interface TreeNodeProps {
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
}

const INDENTATION = 40;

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

  const nodeColor = depth === 0 ? '#2196F3' : '#4CAF50';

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
              {node.id.charAt(0).toUpperCase()}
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

export default TreeNodeComponent;