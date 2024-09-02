import React from 'react';
import Scene from './components/Scene';

function App() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <h1 className="text-4xl font-bold mb-8">Front end React et Three.js</h1>
      <Scene />
    </div>
  );
}

export default App;
