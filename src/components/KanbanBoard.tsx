import React, { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
  closestCorners,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, Trash2, GripVertical } from 'lucide-react';

interface Card {
  id: string;
  title: string;
}

interface Column {
  id: string;
  title: string;
  color: string;
  cards: Card[];
}

const initialColumns: Column[] = [
  {
    id: 'todo',
    title: 'Todo',
    color: '#0EA5E9',
    cards: [
      { id: 'card-1', title: 'Create initial project plan' },
      { id: 'card-2', title: 'Design landing page' },
      { id: 'card-3', title: 'Review codebase structure' },
    ],
  },
  {
    id: 'inProgress',
    title: 'In Progress',
    color: '#F59E0B',
    cards: [
      { id: 'card-4', title: 'Implement authentication' },
      { id: 'card-5', title: 'Set up database schema' },
      { id: 'card-6', title: 'Fix navbar bugs' },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    color: '#10B981',
    cards: [
      { id: 'card-7', title: 'Organize project repository' },
      { id: 'card-8', title: 'Write API documentation' },
    ],
  },
];

const styles = {
  kanbanCard: {
    background: 'white',
    borderRadius: '8px',
    padding: '12px',
    marginBottom: '8px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'grab',
    border: '2px solid transparent',
    transition: 'all 0.2s',
  },
  cardDragHandle: {
    cursor: 'grab',
    display: 'flex',
    alignItems: 'center',
    padding: '4px',
  },
  cardTitle: {
    flex: 1,
    fontSize: '14px',
    color: '#374151',
    cursor: 'text',
    padding: '4px',
    borderRadius: '4px',
  },
  cardInput: {
    flex: 1,
    padding: '6px 8px',
    border: '1px solid #3b82f6',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none',
  },
  cardDeleteBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '4px',
    color: '#ef4444',
    display: 'flex',
    alignItems: 'center',
    transition: 'opacity 0.2s',
  },
  kanbanColumn: {
    background: '#f3f4f6',
    borderRadius: '12px',
    minWidth: '300px',
    maxWidth: '350px',
    display: 'flex',
    flexDirection: 'column' as const,
    height: 'fit-content',
    maxHeight: 'calc(100vh - 200px)',
  },
  columnHeader: {
    padding: '16px',
    borderRadius: '12px 12px 0 0',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'white',
  },
  columnTitle: {
    flex: 1,
    fontSize: '16px',
    fontWeight: 600,
    margin: 0,
  },
  cardCount: {
    background: 'rgba(255, 255, 255, 0.3)',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: 600,
  },
  addCardBtn: {
    background: 'rgba(255, 255, 255, 0.2)',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    padding: '6px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    transition: 'background 0.2s',
  },
  columnContent: {
    padding: '12px',
    flex: 1,
    overflowY: 'auto' as const,
    minHeight: '100px',
  },
  emptyColumn: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    color: '#9ca3af',
  },
  kanbanBoardContainer: {
    padding: '24px',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
  },
  boardHeader: {
    textAlign: 'center' as const,
    marginBottom: '32px',
    color: 'white',
  },
  boardColumns: {
    display: 'flex',
    gap: '20px',
    padding: '20px',
    overflowX: 'auto' as const,
    alignItems: 'flex-start',
  },
  dragOverlayCard: {
    background: 'white',
    borderRadius: '8px',
    padding: '12px',
    boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#374151',
    minWidth: '250px',
  },
};


interface KanbanCardProps {
  card: Card;
  onEdit: (id: string, newTitle: string) => void;
  onDelete: (id: string) => void;
}

const KanbanCard: React.FC<KanbanCardProps> = ({ card, onEdit, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(card.title);
  const [isHovered, setIsHovered] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
  });

  const style = {
    ...styles.kanbanCard,
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    boxShadow: isHovered ? '0 2px 6px rgba(0, 0, 0, 0.15)' : '0 1px 3px rgba(0, 0, 0, 0.1)',
    borderColor: isHovered ? '#e5e7eb' : 'transparent',
  };

  const handleSave = () => {
    if (editValue.trim()) {
      onEdit(card.id, editValue.trim());
    }
    setIsEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={styles.cardDragHandle} {...attributes} {...listeners}>
        <GripVertical size={16} color="#999" />
      </div>

      {isEditing ? (
        <input
          type="text"
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') {
              setEditValue(card.title);
              setIsEditing(false);
            }
          }}
          autoFocus
          style={styles.cardInput}
        />
      ) : (
        <div
          style={{
            ...styles.cardTitle,
            background: isHovered ? '#f9fafb' : 'transparent',
          }}
          onDoubleClick={() => setIsEditing(true)}
        >
          {card.title}
        </div>
      )}

      <button
        onClick={() => onDelete(card.id)}
        style={{
          ...styles.cardDeleteBtn,
          opacity: isHovered ? 1 : 0,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#fee2e2';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'none';
        }}
        title="Delete card"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
};


interface KanbanColumnProps {
  column: Column;
  onAddCard: (columnId: string) => void;
  onEditCard: (cardId: string, newTitle: string) => void;
  onDeleteCard: (cardId: string) => void;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({
  column,
  onAddCard,
  onEditCard,
  onDeleteCard,
}) => {
  const { setNodeRef } = useSortable({
    id: column.id,
    data: { type: 'column' },
  });

  const [isAddBtnHovered, setIsAddBtnHovered] = useState(false);

  return (
    <div style={styles.kanbanColumn}>
      <div style={{ ...styles.columnHeader, backgroundColor: column.color }}>
        <h3 style={styles.columnTitle}>{column.title}</h3>
        <span style={styles.cardCount}>{column.cards.length}</span>
        <button
          onClick={() => onAddCard(column.id)}
          style={{
            ...styles.addCardBtn,
            background: isAddBtnHovered
              ? 'rgba(255, 255, 255, 0.3)'
              : 'rgba(255, 255, 255, 0.2)',
          }}
          onMouseEnter={() => setIsAddBtnHovered(true)}
          onMouseLeave={() => setIsAddBtnHovered(false)}
          title="Add card"
        >
          <Plus size={16} />
        </button>
      </div>

      <div style={styles.columnContent} ref={setNodeRef}>
        <SortableContext items={column.cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {column.cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              onEdit={onEditCard}
              onDelete={onDeleteCard}
            />
          ))}
        </SortableContext>

        {column.cards.length === 0 && (
          <div style={styles.emptyColumn}>
            <Plus size={32} color="#d1d5db" />
            <p style={{ marginTop: '8px', fontSize: '14px', margin: 0 }}>
              Add a card to get started
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const KanbanBoard: React.FC = () => {
  const [columns, setColumns] = useState<Column[]>(initialColumns);
  const [activeCard, setActiveCard] = useState<Card | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const cardId = String(active.id);

    const card = columns
      .flatMap((col) => col.cards)
      .find((c) => c.id === cardId);

    if (card) {
      setActiveCard(card);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    if (activeId === overId) return;

    const activeColumn = columns.find((col) => col.cards.some((c) => c.id === activeId));
    const overColumn = columns.find(
      (col) => col.id === overId || col.cards.some((c) => c.id === overId)
    );

    if (!activeColumn || !overColumn) return;

    setColumns((prev) => {
      const activeCards = activeColumn.cards;
      const overCards = overColumn.cards;

      const activeIndex = activeCards.findIndex((c) => c.id === activeId);
      const overIndex = overCards.findIndex((c) => c.id === overId);

      const activeCard = activeCards[activeIndex];

      if (activeColumn.id === overColumn.id) {
        const reordered = [...activeCards];
        reordered.splice(activeIndex, 1);
        reordered.splice(overIndex >= 0 ? overIndex : reordered.length, 0, activeCard);

        return prev.map((col) =>
          col.id === activeColumn.id ? { ...col, cards: reordered } : col
        );
      } else {
        const newActiveCards = activeCards.filter((c) => c.id !== activeId);
        const newOverCards = [...overCards];

        if (overIndex >= 0) {
          newOverCards.splice(overIndex, 0, activeCard);
        } else {
          newOverCards.push(activeCard);
        }

        return prev.map((col) => {
          if (col.id === activeColumn.id) return { ...col, cards: newActiveCards };
          if (col.id === overColumn.id) return { ...col, cards: newOverCards };
          return col;
        });
      }
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveCard(null);
  };

  const handleAddCard = (columnId: string) => {
    const newCard: Card = {
      id: `card-${Date.now()}`,
      title: 'New Card',
    };

    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId ? { ...col, cards: [...col.cards, newCard] } : col
      )
    );
  };

  const handleEditCard = (cardId: string, newTitle: string) => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        cards: col.cards.map((card) =>
          card.id === cardId ? { ...card, title: newTitle } : card
        ),
      }))
    );
  };

  const handleDeleteCard = (cardId: string) => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        cards: col.cards.filter((card) => card.id !== cardId),
      }))
    );
  };


  const isMobile = window.innerWidth <= 768;
  const responsiveColumnStyle = isMobile
    ? { ...styles.boardColumns, flexDirection: 'column' as const, padding: '12px' }
    : styles.boardColumns;

  const responsiveKanbanColumnStyle = isMobile
    ? { ...styles.kanbanColumn, minWidth: '100%', maxWidth: '100%' }
    : styles.kanbanColumn;

  return (
    <div style={styles.kanbanBoardContainer}>
      <div style={styles.boardHeader}>
        <h1 style={{ fontSize: '36px', fontWeight: 700, margin: '15px 0 8px 0' }}>
          Kanban Board
        </h1>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div style={responsiveColumnStyle}>
          {columns.map((column) => (
            <div key={column.id} style={responsiveKanbanColumnStyle}>
              <KanbanColumn
                column={column}
                onAddCard={handleAddCard}
                onEditCard={handleEditCard}
                onDeleteCard={handleDeleteCard}
              />
            </div>
          ))}
        </div>

        <DragOverlay>
          {activeCard ? (
            <div style={styles.dragOverlayCard}>
              <GripVertical size={16} color="#999" />
              <span>{activeCard.title}</span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

export default KanbanBoard;