import React from 'react';
import { Link, Routes, Route } from 'react-router';
import TreeView from './components/TreeView';
import KanbanBoard from './components/KanbanBoard';

function App() {
  return (
    <div className="App">
      <div className="">
        <nav>
          <ul>
            <li>
              <Link to="/Q1">Tree View Component</Link>
            </li>
            <li>
              <Link to="/Q2">Kanban Board Component</Link>
            </li>
          </ul>
        </nav>
      </div>
      <Routes>
        <Route path="/Q1" element={<TreeView />} />
        <Route path="/Q2" element={<KanbanBoard />} />
      </Routes>
    </div>
  );
}

export default App;
