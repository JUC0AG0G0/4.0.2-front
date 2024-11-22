import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Card,
    CardContent,
    CardActions,
    Typography,
    IconButton,
    Tooltip,
    TextField,
    ThemeProvider,
    createTheme,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';

const darkTheme = createTheme({
    palette: {
        mode: 'dark',
    },
});

const TextureSelect = () => {
    const [textures, setTextures] = useState([]);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const { id_car } = useParams();

    useEffect(() => {
        if (id_car) {
            fetchTextures();
        }
    }, [id_car]);

    const fetchTextures = async () => {
        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/textures/car/${id_car}`);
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

    const handleSelectConfig = (id) => {
        // créé cookie pour enregistré la voiture et livrée séléctionné
    }

    const handleEdit = (id) => {
        handleSelectConfig(id);
        navigate(`/edit`);
    };

    const handleDelete = (id) => {
        console.log('Delete texture:', id);
        // modal de confirmation

        // envoie requette

        // si reponse success 
        // suppression dynamique du seul element sans tous les recharger ou les reget

        // si delete fail
        // snakbar fail 

    };

    const handleView = (id) => {
        handleSelectConfig(id);
        navigate(`/showroom`);
    };

    const handleNameChange = (id, newName) => {
        

        // envoie requette

        // si reponse success 
        setTextures((prevTextures) =>
            prevTextures.map((texture) =>
                texture.id === id ? { ...texture, name: newName } : texture
            )
        );
        console.log(`Nom mis à jour pour la texture ${id}: ${newName}`);
        
        // si delete fail
        // snakbar fail
    };

    const [editingId, setEditingId] = useState(null);

    return (
        <ThemeProvider theme={darkTheme}>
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
                        paddingBottom: '10rem'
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
                        Créé ou sélectionne la texture que tu veux modifier
                    </h1>

                    {error && <Typography color="error">Erreur: {error}</Typography>}

                    <div style={{ width: '100%', maxWidth: '600px' }}>
                        {textures.length > 0 ? (
                            textures.map((texture) => (
                                <Card
                                    key={texture.id}
                                    style={{
                                        marginBottom: '20px',
                                        backgroundColor: '#1E1E1E',
                                        color: '#E5E7EB',
                                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'scale(1.05)';
                                        e.currentTarget.style.boxShadow = '0 4px 20px rgba(255, 255, 255, 0.2)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'scale(1)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }}
                                >
                                    <CardContent
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                        }}
                                    >
                                        {editingId === texture.id ? (
                                            <TextField
                                                value={texture.name}
                                                onChange={(e) =>
                                                    handleNameChange(texture.id, e.target.value)
                                                }
                                                onBlur={() => setEditingId(null)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') setEditingId(null);
                                                }}
                                                autoFocus
                                                variant="standard"
                                                style={{ flex: 1, marginRight: '16px', color: 'white' }}
                                                InputProps={{
                                                    style: { color: 'white' },
                                                }}
                                            />
                                        ) : (
                                            <Typography
                                                variant="h6"
                                                onClick={() => setEditingId(texture.id)}
                                                style={{
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                {texture.name}
                                            </Typography>
                                        )}
                                        <CardActions>
                                            <Tooltip title="Voir la texture" arrow placement="top">
                                                <IconButton
                                                    aria-label="view"
                                                    onClick={() => handleView(texture.id)}
                                                    style={{ color: '#64B5F6' }}
                                                >
                                                    <VisibilityIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Modifier la texture" arrow placement="top">
                                                <IconButton
                                                    aria-label="edit"
                                                    onClick={() => handleEdit(texture.id)}
                                                    style={{ color: '#90CAF9' }}
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Supprimer la texture" arrow placement="top">
                                                <IconButton
                                                    aria-label="delete"
                                                    onClick={() => handleDelete(texture.id)}
                                                    style={{ color: '#F44336' }}
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </CardActions>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <Typography>Aucune texture disponible.</Typography>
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
        </ThemeProvider>
    );
};

export default TextureSelect;
