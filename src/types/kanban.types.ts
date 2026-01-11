export interface Card {
  id: string;
  title: string;
  description?: string;
}

export interface Column {
  id: string;
  title: string;
  color: string;
  cards: Card[];
}

export type ColumnId = 'todo' | 'inProgress' | 'done';