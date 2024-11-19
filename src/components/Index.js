import React from 'react';
import CarSelect from './CarSelect';

function App() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <div className="flex flex-col items-center justify-center text-center space-y-6 px-6 py-16 w-full">
        <img src="/img/logo.svg" alt="logo" className="h-16 mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold text-gray-200 tracking-wide">
          Selectionne la voiture que tu veux modifié
        </h1>
        <p className="text-lg text-gray-300"> </p>
        <div className="w-full -mt-16">
          <CarSelect />
        </div>
      </div>
    </div>
  );
}

export default App;
