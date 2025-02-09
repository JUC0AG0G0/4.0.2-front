import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardActions, Typography, IconButton, Tooltip, TextField, ThemeProvider, createTheme, Snackbar, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Loading from './loading/Loading';
import BackButton from './BackButton';

const darkTheme = createTheme({
    palette: {
        mode: 'dark',
    },
});


const getCookie = (name) => {
    const cookies = document.cookie.split('; ');
    for (const cookie of cookies) {
        const [key, value] = cookie.split('=');
        if (key === name) return decodeURIComponent(value);
    }
    return null;
};

const setCookie = (name, value, path = '/') => {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=${path}`;
};

const TextureSelect = () => {
    const [loading, setLoading] = useState(true);
    const [openDialogCreate, setOpenDialogCreate] = useState(false);
    const [openDialogDelete, setOpenDialogDelete] = useState(false);
    const [textureToDelete, setTextureToDelete] = useState(null);
    const [textures, setTextures] = useState([]);
    const [error, setError] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const [newTextureName, setNewTextureName] = useState('');
    const navigate = useNavigate();
    const { id_car } = useParams();

    useEffect(() => {
        const initializeCarCookie = async () => {
            const carCookie = getCookie('car');
            const carCookieId = carCookie ? carCookie.split(',')[0] : null;
        
            if (!carCookie || carCookieId !== id_car) {
                if (id_car) {
                    try {
                        const response = await fetch(`${process.env.REACT_APP_API_URL}/car/${id_car}`);
                        if (!response.ok) {
                            throw new Error('Erreur lors de la récupération des données de la voiture');
                        }
                        const carData = await response.json();
                        setCookie('car', `${carData.id},${carData.name},${carData.full_name}`);
                    } catch (error) {
                        showSnackbar('Erreur lors de la création/mise à jour du cookie car', 'error');
                    }
                }
            }
        };
        

        initializeCarCookie();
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
            setLoading(false);
        } catch (error) {
            setError(error.message);
            showSnackbar('Erreur lors de la récupération des textures', 'error');
            setLoading(false);
        }
    };

    const updateTextureName = async (id, newName) => {
        try {
            const response = await fetch(
                `${process.env.REACT_APP_API_URL}/textures/${id}?newName=${encodeURIComponent(newName)}`,
                {
                    method: 'PUT',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                    },
                }
            );
    
            if (!response.ok) {
                throw new Error('Erreur lors de la mise à jour du nom de la texture.');
            }
    
            const updatedTexture = await response.json();
            return updatedTexture;
        } catch (error) {
            showSnackbar(`Échec de la mise à jour: ${error.message}`, 'error');
            return null;
        }
    };
    
    const handleNameChange = async (id, newName) => {
        const updatedTexture = await updateTextureName(id, newName);
        if (updatedTexture) {
            setTextures((prevTextures) =>
                prevTextures.map((texture) =>
                    texture.id === id ? { ...texture, name: updatedTexture.name } : texture
                )
            );
            showSnackbar(`Nom de la texture mis à jour`, 'success');
        }
    };
    
    const handleView = (textureId) => {

        const carCookie = getCookie('car');
        if (!carCookie) {
            showSnackbar('Erreur: impossible de récupérer les données du véhicule.', 'error');
            return;
        }

        const [carId, carName, carFullName] = carCookie.split(',');
        const selectedTexture = textures.find((texture) => texture.id === textureId);

        if (selectedTexture) {
            const textureCookieValue = `${carId},${carName},${carFullName},${selectedTexture.id},${selectedTexture.name}`;
            setCookie('carTextureSelected', textureCookieValue);
            navigate(`/showroom`);
        } else {
            showSnackbar('Texture sélectionnée introuvable.', 'error');
        }
    };

    const handleEdit = (textureId) => {

        const carCookie = getCookie('car');
        if (!carCookie) {
            showSnackbar('Erreur: impossible de récupérer les données du véhicule.', 'error');
            return;
        }

        const [carId, carName, carFullName] = carCookie.split(',');
        const selectedTexture = textures.find((texture) => texture.id === textureId);

        if (selectedTexture) {
            const textureCookieValue = `${carId},${carName},${carFullName},${selectedTexture.id},${selectedTexture.name}`;
            setCookie('carTextureSelected', textureCookieValue);
            
            showSnackbar('Fonctionnalité à implémenter: modifier une textutre.', 'info');

            navigate(`/edit`);
        } else {
            showSnackbar('Texture sélectionnée introuvable.', 'error');
        }
    };

    const handleDelete = (texture) => {
        setTextureToDelete(texture);
        setOpenDialogDelete(true);
    };

    const confirmDelete = async () => {
        if (textureToDelete) {
            try {
                const response = await fetch(
                    `${process.env.REACT_APP_API_URL}/textures/${textureToDelete.id}`,
                    {
                        method: 'DELETE',
                    }
                );

                if (response.ok) {
                    setTextures((prevTextures) =>
                        prevTextures.filter((t) => t.id !== textureToDelete.id)
                    );
                    showSnackbar(`Texture supprimée avec succès: ${textureToDelete.name}`, 'success');
                } else {
                    showSnackbar('Échec de la suppression de la texture.', 'error');
                }
            } catch (error) {
                showSnackbar('Erreur lors de la suppression de la texture.', 'error');
            }
        }

        setOpenDialogDelete(false);
        setTextureToDelete(null);
    };

    const handleCloseDialogDelete = () => {
        setOpenDialogDelete(false);
        setTextureToDelete(null);
    };

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

    const closeSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };


    const createTexture = async () => {
        if (!newTextureName.trim()) {
            showSnackbar('Le nom de la texture ne peut pas être vide.', 'error');
            return;
        }

        try {
            const response = await fetch(`${process.env.REACT_APP_API_URL}/textures`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: newTextureName,
                    carId: id_car,
                }),
            });
    
            if (!response.ok) {
                throw new Error('Erreur lors de la création de la texture.');
            }
    
            const data = await response.json();
    
            showSnackbar(`Texture créée avec succès : ID ${data.id}`, 'success');
    
            const newTextureId = data.id;
    
            setOpenDialogCreate(false);
            setNewTextureName('');

            const carCookie = getCookie('car');
            if (!carCookie) {
                showSnackbar('Erreur: impossible de récupérer les données du véhicule.', 'error');
                return;
            }
    
            const [carId, carName, carFullName] = carCookie.split(',');

            const textureCookieValue = `${carId},${carName},${carFullName},${newTextureId},${newTextureName}`;
            setCookie('carTextureSelected', textureCookieValue);
            
            navigate(`/edit`);
            
        } catch (error) {
            showSnackbar('Une erreur est survenue lors de la création de la texture.', 'error');
        }
    };

    const handleOpenDialogCreate = () => {
        setOpenDialogCreate(true);
    };

    const handleCloseDialogCreate = () => {
        setOpenDialogCreate(false);
        setNewTextureName('');
    };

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
                <BackButton /> 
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
                        paddingBottom: '10rem',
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
                        Crée ou sélectionne la texture que tu veux modifier
                    </h1>

                    {error && <Typography color="error">Erreur: {error}</Typography>}

                    {loading ? (
                        <Loading />
                    ) : (
                    <div style={{ width: '100%', maxWidth: '600px' }}>
                        <Card
                            style={{
                                marginBottom: '20px',
                                backgroundColor: '#1E1E1E',
                                color: '#E5E7EB',
                                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                                cursor: 'pointer',
                            }}
                            onClick={handleOpenDialogCreate}
                        >
                            <CardContent
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <AddIcon style={{ marginRight: '10px' }} />
                                <Typography>Créer une nouvelle texture</Typography>
                            </CardContent>
                        </Card>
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
                                        e.currentTarget.style.boxShadow =
                                            '0 4px 20px rgba(255, 255, 255, 0.2)';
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
                                            value={editingId === texture.id ? texture.tempName || texture.name : texture.name}
                                            onChange={(e) => {
                                                setTextures((prevTextures) =>
                                                    prevTextures.map((t) =>
                                                        t.id === texture.id ? { ...t, tempName: e.target.value } : t
                                                    )
                                                );
                                            }}
                                            onBlur={() => {
                                                if (texture.tempName && texture.tempName !== texture.name) {
                                                    handleNameChange(texture.id, texture.tempName);
                                                }
                                                setEditingId(null);
                                                setTextures((prevTextures) =>
                                                    prevTextures.map((t) =>
                                                        t.id === texture.id ? { ...t, tempName: undefined } : t
                                                    )
                                                );
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && texture.tempName && texture.tempName !== texture.name) {
                                                    handleNameChange(texture.id, texture.tempName);
                                                    setEditingId(null);
                                                    setTextures((prevTextures) =>
                                                        prevTextures.map((t) =>
                                                            t.id === texture.id ? { ...t, tempName: undefined } : t
                                                        )
                                                    );
                                                }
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
                                                    onClick={() => handleDelete(texture)}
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
                    )}
                </div>


                <Dialog
                    open={openDialogCreate}
                    onClose={handleCloseDialogCreate}
                    aria-labelledby="create-dialog-title"
                    aria-describedby="create-dialog-description"
                >
                    <DialogTitle id="create-dialog-title">
                        Créer une nouvelle texture
                    </DialogTitle>
                    <DialogContent>
                        <DialogContentText id="create-dialog-description">
                            Entrez un nom pour la nouvelle texture :
                        </DialogContentText>
                        <TextField
                            autoFocus
                            margin="dense"
                            id="name"
                            label="Nom de la texture"
                            type="text"
                            fullWidth
                            value={newTextureName}
                            onChange={(e) => setNewTextureName(e.target.value)}
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseDialogCreate}>Annuler</Button>
                        <Button onClick={createTexture} variant="contained" color="primary">
                            Ajouter
                        </Button>
                    </DialogActions>
                </Dialog>

                <Dialog
                    open={openDialogDelete}
                    onClose={handleCloseDialogDelete}
                    aria-labelledby="alert-dialog-title"
                    aria-describedby="alert-dialog-description"
                >
                    <DialogTitle id="alert-dialog-title">
                        Confirmer la suppression
                    </DialogTitle>
                    <DialogContent>
                        <DialogContentText id="alert-dialog-description">
                            Êtes-vous sûr de vouloir supprimer la texture{' '}
                            <strong>{textureToDelete?.name}</strong> ?
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseDialogDelete}>Annuler</Button>
                        <Button onClick={confirmDelete} autoFocus variant="contained" color="error">
                            Supprimer
                        </Button>
                    </DialogActions>
                </Dialog>
                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={3000}
                    onClose={closeSnackbar}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                >
                    <Alert onClose={closeSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                        {snackbar.message}
                    </Alert>
                </Snackbar>
            </div>
        </ThemeProvider>
    );
};

export default TextureSelect;
