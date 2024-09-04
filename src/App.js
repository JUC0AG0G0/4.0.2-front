import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Annuaire from './components/Annuaire';
import Object from './components/Object';
import Index from './components/Index';

function App() {
  return (
    <Router>
      <div className="App h-screen w-screen">
        <Routes>
          <Route path="/Annuaire" element={<Annuaire />} />
          <Route path="/Index" element={<Index />} />
          <Route path="/Object" element={<Object />} />
          <Route path="/*" element={<Index />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
