import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const BackButton = () => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleMouseMove = (event) => {
      const percentage = (event.clientY / window.innerHeight) * 100;
      setIsVisible(percentage >= 0 && percentage <= 20);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <button
      onClick={() => navigate('/')}
      className={`
        fixed top-5 left-5
        border-2 border-white bg-transparent
        text-white p-2 rounded
        transition-all duration-300
        ${isVisible ? 'opacity-100' : 'opacity-0'}
        hover:shadow-[0_0_10px_2px_rgba(255,255,255,0.9)]
        z-50
      `}
      style={{
        pointerEvents: isVisible ? 'auto' : 'none',
      }}
    >
      Retour
    </button>
  );
};

export default BackButton;
