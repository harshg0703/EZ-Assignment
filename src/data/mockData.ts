import { Column } from '../types/kanban.types';
import { TreeNode } from '../types/tree.types';

export const initialTreeData: TreeNode[] = [
  {
    id: 'A',
    label: 'Level A',
    level: 'Level A',
    children: [
      {
        id: 'B',
        label: 'Level A',
        level: 'Level A',
        hasChildren: true,
        isLoaded: false,
      },
      {
        id: 'C',
        label: 'Level A',
        level: 'Level A',
        children: [
          {
            id: 'D',
            label: 'Level A',
            level: 'Level A',
          },
          {
            id: 'E',
            label: 'Level A',
            level: 'Level A',
          },
        ],
      },
      {
        id: 'F',
        label: 'Level A',
        level: 'Level A',
      },
      {
        id: 'G',
        label: 'Level A',
        level: 'Level A',
      },
    ],
  },
];


// Simulate API call for lazy loading
export const fetchChildNodes = (parentId: string): Promise<TreeNode[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockChildren: TreeNode[] = [
        {
          id: `${parentId}-child-${Date.now()}-1`,
          label: 'Level A',
          level: 'Level A',
        },
        {
          id: `${parentId}-child-${Date.now()}-2`,
          label: 'Level A',
          level: 'Level A',
        },
      ];
      resolve(mockChildren);
    }, 800);
  });
};


export const initialColumns: Column[] = [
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