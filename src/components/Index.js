import React from 'react';
import CarSelect from './CarSelect';

function App() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'black',
        color: 'white',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Contenu principal avec défilement interne */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          textAlign: 'center',
          padding: '16px',
          width: '100%',
          height: '100vh',
          overflowY: 'auto',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {/* Masque la barre dans Webkit */}
        <style>
          {`
            ::-webkit-scrollbar {
              display: none;
            }
          `}
        </style>
        <h1
          style={{
            paddingTop: '6rem',
            paddingBottom: '6rem',
            fontSize: '2.5rem',
            fontWeight: '600',
            color: '#E5E7EB',
          }}
        >
          Selectionne la voiture que tu veux modifié
        </h1>
        <div style={{ width: '100%', marginTop: '16px' }}>
          <CarSelect />
        </div>
      </div>

      {/* Dégradé en bas de l'écran */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '20rem',
          backgroundImage: 'linear-gradient(to top, black, transparent)',
          pointerEvents: 'none',
        }}
      ></div>
    </div>
  );
}

export default App;
