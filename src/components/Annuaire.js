import React from 'react';
import Link from '@mui/material/Link';

const routes = [
  { path: '/index', name: 'Index' },
  { path: '/annuaire', name: 'annuaire' },
  { path: '/object', name: 'object' }
];

const Annuaire = () => {
  return (
    <div>
      <h1>Annuaire</h1>
        <ul>
        {routes.map((route, index) => (
            <li key={index}>
              <Link underline="hover" target="_blank" href={route.path}>{route.name}</Link>
            </li>
          ))}
        </ul>
    </div>
  );
};

export default Annuaire;