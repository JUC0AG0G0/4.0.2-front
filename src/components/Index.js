import React from 'react';
import ModeSelect from './ModeSelect';
import CarSelect from './CarSelect';

function App() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <h1 className="text-4xl font-bold mb-8">Car Paint</h1>

      {/* Choix du mode */}

      <div className='h-2/4 bg-gray-600 w-2/4' >
          <ModeSelect />
          <CarSelect />
      </div>
    </div>
  );
}

export default App;
