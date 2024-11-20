import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const TextureSelect = () => {
    const [textures, setTextures] = useState([]);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const { id_car } = useParams();

    useEffect(() => {
        console.log("useEffect");
        if (id_car) {
            console.log(id_car);
            fetchTextures();
        }
    }, [id_car]);

    const fetchTextures = async () => {
        console.log("Envoi de la requête pour l'ID voiture:", id_car);
        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/textures/car/${id_car}`);
            console.log("Réponse de l'API:", response);
            if (!response.ok) {
                throw new Error('Erreur lors de la récupération des données');
            }
            const data = await response.json();
            setTextures(data);
        } catch (error) {
            setError(error.message);
            console.error('Erreur:', error);
        }
    };

    const handleTextureSelect = (id) => {
        document.cookie = `texture=${id}; path=/;`;
        navigate('/');
    };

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
                    Créé ou sélectionne la texture à modifié ou à regardé
                </h1>

                {error && <p style={{ color: 'red' }}>Erreur: {error}</p>}

                <div style={{ width: '100%', marginTop: '16px' }}>
                    {textures.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
                            {textures.map((texture) => (
                                <div key={texture.id} style={{ margin: '10px', textAlign: 'center' }}>
                                    <p>{texture.name}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>Aucune texture disponible.</p>
                    )}
                </div>
            </div>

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
};

export default TextureSelect;
