import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  TextField,
  Typography,
  IconButton,
  Popover,
  Tooltip,
  Switch,
  Snackbar,
  Alert,
  ThemeProvider,
  createTheme,
} from "@mui/material";
import { ChromePicker } from "react-color";
import CloseIcon from "@mui/icons-material/Close";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SaveIcon from "@mui/icons-material/Save";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import CircleIcon from "@mui/icons-material/Circle";
import RectangleIcon from "@mui/icons-material/Rectangle";
import ChangeHistoryIcon from "@mui/icons-material/ChangeHistory";
import GetAppIcon from "@mui/icons-material/GetApp";
import VisibilityIcon from "@mui/icons-material/Visibility";
import HelpIcon from "@mui/icons-material/Help";
import CreateIcon from "@mui/icons-material/Create";
import Button from "@mui/material/Button";
import GridOnIcon from "@mui/icons-material/GridOn";
import GridOffIcon from "@mui/icons-material/GridOff";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
  },
});

const generateExponentialValues = () => {
  const values = [];
  for (let i = 20; i <= 1500; i *= 1.1) {
    values.push(Math.round(i));
  }
  return values;
};

export default function Edit() {
  // const react
  const navigate = useNavigate();

  // const element
  const [elements, setElements] = useState([]);
  const [originalTexture, setOriginalTexture] = useState(null);
  const [selectedElement, setSelectedElement] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);

  const open = Boolean(anchorEl);

  const saveAndPrintOrder = (updatedElements) => {
    // console.log("Nouvel ordre des éléments :", updatedElements);
    setElementEditPatchSLogic();
  };

  const [isSaved, setIsSaved] = useState(true);
  const [autoSave, setIsAutoSave] = useState(false);

  const handleColorClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClosePopover = () => {
    setAnchorEl(null);
  };

  const toggleAutoSave = () => {
    setIsAutoSave(!autoSave);
  };

  const [lineSize, setLineSize] = useState(20);
  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const exponentialValues = generateExponentialValues();

  const handleValueSelect = (value) => {
    setLineSize(value);
    setDropdownVisible(false);
  };

  const [color, setColor] = useState("#ffffff");
  const [isColorPickerVisible, setColorPickerVisible] = useState(false);

  const handleColorChangeNavBar = (newColor) => {
    setColor(newColor.hex);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    if (value === "" || /^\d+$/.test(value)) {
      setLineSize(value);
    }
  };

  const handleBlur = () => {
    const numericValue = Number(lineSize);
    if (isNaN(numericValue) || numericValue < 20 || numericValue > 1500) {
      setLineSize(20);
    }
    setTimeout(() => setDropdownVisible(false), 200);
  };

  const [imageData, setImageData] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const closeSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const [gridBaseTexture, setGridBaseTexture] = useState(true);

  const HandleGridBaseTexture = () => {
    setGridBaseTexture(!gridBaseTexture);
  };

  const [carfull_name, setCarfull_name] = useState();

  // recuperation du nom complet de la voiture modifié
  useEffect(() => {
    const getCookie = (name) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop().split(";").shift();
      return null;
    };

    const carTextureCookie = getCookie("carTextureSelected");

    if (carTextureCookie) {
      const decodedCookie = decodeURIComponent(carTextureCookie);
      const carInfo = decodedCookie.split(",");

      if (carInfo.length > 2) {
        setCarfull_name(carInfo[2]);
      } else {
        console.error("Le format du cookie n'est pas correct");
      }
    } else {
      console.error("Cookie 'carTextureSelected' introuvable");
    }
  }, []);

  // generation cookie qui dit que l'on est en mode edition
  useEffect(() => {
    document.cookie = "onEditPage=true; path=/; max-age=86400";

    return () => {
      document.cookie = "onEditPage=; path=/; max-age=0";
    };
  }, []);

  const getIdTextureFromCookie = () => {
    const cookieValue = document.cookie
      .split("; ")
      .find((row) => row.startsWith("carTextureSelected="))
      ?.split("=")[1];

    if (!cookieValue) return null;

    const parts = decodeURIComponent(cookieValue).split(",");
    return parts.length >= 4 ? parts[3] : null;
  };

  // Requette Get texture
  useEffect(() => {
    const getIdTextureFromCookie = () => {
      const cookieValue = document.cookie
        .split("; ")
        .find((row) => row.startsWith("carTextureSelected="))
        ?.split("=")[1];

      if (!cookieValue) return null;

      const parts = decodeURIComponent(cookieValue).split(",");
      return parts.length >= 4 ? parts[3] : null;
    };

    const fetchTexture = async () => {
      const id_texture = getIdTextureFromCookie();
      if (!id_texture) {
        console.error("ID de texture introuvable dans le cookie");
        return;
      }

      try {
        const response = await fetch(
          `${process.env.REACT_APP_API_URL}/textures/${id_texture}/forms`
        );
        if (!response.ok)
          throw new Error("Erreur lors de la récupération de la texture");

        const data = await response.json();

        setOriginalTexture(data.texture || []);
        setElements(Array.isArray(data.texture) ? data.texture : []);
        localStorage.setItem(
          "originalTexture",
          JSON.stringify(data.texture || [])
        );
      } catch (error) {
        console.error("Impossible de récupérer la texture :", error);
        setOriginalTexture([]);
        setElements([]);
        localStorage.removeItem("originalTexture");
      }
    };

    fetchTexture();
  }, []);

  const updateElement = (key, value) => {
    setSelectedElement({ ...selectedElement, [key]: value });
    setElements((prev) =>
      prev.map((el) =>
        el.id === selectedElement.id ? { ...el, [key]: value } : el
      )
    );
    setElementEditPatchLogic(selectedElement.id);
  };

  // Changement point triangle séléctionné
  const updateTrianglePoint = (index, key, value) => {
    const updatedPoints = [...selectedElement.points];
    updatedPoints[index][key] = value;
    updateElement("points", updatedPoints);
    setElementEditPatchLogic(selectedElement.id);
  };

  // Changement couleur de la form séléctionné
  const handleColorChange = (color) => {
    setSelectedElement((prev) => {
      const updatedElement = { ...prev, color: color.hex };
      setElements((prevElements) =>
        prevElements.map((el) =>
          el.id === updatedElement.id ? updatedElement : el
        )
      );
      setElementEditPatchLogic(updatedElement.id);
      return updatedElement;
    });
  };

  const handleBlurNavBar = () => {
    if (!/^#([0-9A-F]{3}){1,2}$/i.test(color)) {
      setColor("#ffffff");
    }
    setTimeout(() => setColorPickerVisible(false), 200);
  };

  // Ajout de formes dans la liste
  const handleAddShape = (shapeType) => {
    setIsSaved(false);
    const newId = elements.length + 1;
    const newElement = {
      id: newId.toString(),
      name: `${shapeType.charAt(0).toUpperCase() + shapeType.slice(1)}${newId}`,
      type: shapeType,
      index: newId,
      color: color,
    };

    if (shapeType === "rectangle") {
      newElement.x = 100;
      newElement.y = 100;
      newElement.width = 150;
      newElement.height = 100;
    } else if (shapeType === "circle") {
      newElement.x = 200;
      newElement.y = 200;
      newElement.rayon = lineSize;
    } else if (shapeType === "triangle") { // A reffaire
      newElement.points = [
        { x: 300, y: 300 },
        { x: 350, y: 400 },
        { x: 250, y: 400 },
      ];
    }

    setElements([...elements, newElement]);
    setElementEditCreateLogic(newId);
  };

  // Suppression de formes dans la liste
  const handleRemoveShape = (shapeId) => {
    setIsSaved(false);
    setElements((prevElements) =>
      prevElements.filter((el) => el.id !== shapeId)
    );
    setSelectedElement(null);
    setElementEditDeleteLogic(shapeId);
  };

  // Création de la popup pour afficher la visualisation de la voiture
  const handlePreview = () => {
    handleGenerateImage();
    let url = window.location.origin + "/showroom";

    let options =
      "width=800,height=600,left=100,top=100,resizable=yes,scrollbars=yes";

    let maPopup = window.open(url, "maPopup", options);

    if (!maPopup || maPopup.closed || typeof maPopup.closed == "undefined") {
      alert("La popup a été bloquée par le navigateur.");
    }
  };

  // Téléchagement texture
  const handleDownload = () => {
    console.log("Downloading work...");

    console.log(elements);

    const imageData = localStorage.getItem("editedtexture");

    const link = document.createElement("a");
    link.href = imageData;
    link.download = "texture.png";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Generation image + stockage localstorage
  const handleGenerateImage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 2048;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    originalTexture.forEach((el) => {
      ctx.fillStyle = el.color;

      if (el.type === "rectangle") {
        ctx.fillRect(el.x, el.y, el.width, el.height);
      } else if (el.type === "circle") {
        ctx.beginPath();
        ctx.arc(el.x, el.y, el.rayon, 0, 2 * Math.PI);
        ctx.fill();
      } else if (el.type === "triangle") {
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        ctx.lineTo(el.points[1].x, el.points[1].y);
        ctx.lineTo(el.points[2].x, el.points[2].y);
        ctx.closePath();
        ctx.fill();
      }
    });

    const imageData = canvas.toDataURL("image/png");

    window.dispatchEvent(new Event("storage"));
  };

  // Génération image + sauvegarde variable
  const handleGenerateImageDirectRender = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 2048;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    elements.forEach((el) => {
      ctx.fillStyle = el.color;

      if (el.type === "rectangle") {
        ctx.fillRect(el.x, el.y, el.width, el.height);
      } else if (el.type === "circle") {
        ctx.beginPath();
        ctx.arc(el.x, el.y, el.rayon, 0, 2 * Math.PI);
        ctx.fill();
      } else if (el.type === "triangle") {
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        ctx.lineTo(el.points[1].x, el.points[1].y);
        ctx.lineTo(el.points[2].x, el.points[2].y);
        ctx.closePath();
        ctx.fill();
      }
    });

    const imageData = canvas.toDataURL("image/png");
    localStorage.setItem("editedtexture", imageData);
    setImageData(imageData);
  };

  {
    /*       
//#region Sauvegarde 
*/
  }

  // A chaque  changement
  useEffect(() => {
    const areEqual =
      JSON.stringify(elements) === JSON.stringify(originalTexture);
    setIsSaved(areEqual);

    if (autoSave && !areEqual) {
      handleSave();
    }

    handleGenerateImageDirectRender();
  }, [elements, originalTexture, autoSave]);

  // Logique de sauvegarde
  const handleSave = async () => {
    console.log("Saving changes...");

    // Appel methode de choix du type de requette
    const isSavedSuccessfully = await desicionTypeRequestToSave();

    if (isSavedSuccessfully) {
      setOriginalTexture(elements);
      handleGenerateImage();
      setIsSaved(true);
      setElementEditAllFalse();
      setElementEditPatchS(false);
      showSnackbar("Changements bien enregistrés", "info");
    } else {
      showSnackbar("Erreur lors de l'enregistrement", "error");
    }
  };

  // Plusieur variable pour savoir type de modification
  const [elementEditPatchS, setElementEditPatchS] = useState(false);
  const [elementEditPatch, setElementEditPatch] = useState(false);
  const [elementEditDelete, setElementEditDelete] = useState(false);
  const [elementEditCreate, setElementEditCreate] = useState(false);
  const [modifiedElementId, setModifiedElementId] = useState(null);

  const setElementEditPatchSLogic = () => {
    // A placer (changement d'ordre)
    if (!elementEditPatchS) {
      setElementEditPatchS(true);
      setElementEditAllFalse();
    }
  };

  const setElementEditPatchLogic = (id) => {
    // A placer (edition)
    if (elementEditPatchS) return;
    if (elementEditCreate && modifiedElementId && modifiedElementId !== id)
      return;
    if (modifiedElementId && modifiedElementId !== id) {
      setElementEditPatchS(true);
      setElementEditAllFalse();
    } else if (!modifiedElementId) {
      setModifiedElementId(id);
      setElementEditPatch(true);
    }
  };

  const setElementEditDeleteLogic = (id) => {
    // A placer (supression)
    if (elementEditPatchS) return;
    if (modifiedElementId && modifiedElementId !== id) {
      setElementEditPatchS(true);
      setElementEditAllFalse();
    } else if (modifiedElementId == null) {
      setModifiedElementId(id);
      setElementEditDelete(true);
    }
  };

  const setElementEditCreateLogic = (id) => {
    // A placer (creation)
    if (elementEditPatchS) return;
    if (!modifiedElementId) {
      setModifiedElementId(id);
      setElementEditCreate(true);
    }
  };

  const setElementEditAllFalse = () => {
    setModifiedElementId(null);
    setElementEditCreate(false);
    setElementEditDelete(false);
    setElementEditPatch(false);
  };

  // fonction qui definit quelle méthode de sauvegarede a utilisé
  const desicionTypeRequestToSave = async () => {
    try {
      if (elementEditPatchS) {
        return await handleSaveRequestPATCHS();
      } else if (elementEditPatch) {
        return await handleSaveRequestPATCH();
      } else if (elementEditCreate) {
        return await handleSaveRequestCREATE();
      } else if (elementEditDelete) {
        return await handleSaveRequestDELETE();
      } else {
        console.warn("Aucune modification détectée.");
        return false;
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde :", error);
      showSnackbar("Erreur lors de la sauvegarde :", "error");
      return false;
    }
  };

  // Créé les différentes fonction pour enregistré les modification dans la base de donnée
  const handleSaveRequestPATCHS = async () => {
    console.log(
      "PATCHS - Mise à jour de la texture avec tous les éléments",
      elements
    );
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/textures/forms`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texture: elements }),
        }
      );
      if (!response.ok)
        throw new Error("Erreur lors de la mise à jour de la texture");
      showSnackbar("Erreur lors de la mise à jour de la texture", "error");
      return true;
    } catch (error) {
      console.error("Erreur PATCHS:", error);
      showSnackbar("Erreur lors de l'enregistrement", "error");
      return false;
    }
  };

  const handleSaveRequestPATCH = async () => {
    if (!modifiedElementId) return false;
    const elementToUpdate = elements.find(
      (el) => el.id === String(modifiedElementId)
    );
    console.log("PATCH - Mise à jour de l'élément", elementToUpdate);
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/forms/${modifiedElementId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(elementToUpdate),
        }
      );
      if (!response.ok)
        throw new Error("Erreur lors de la mise à jour de l'élément");
      showSnackbar("Erreur lors de la mise à jour de l'élément", "error");
      return true;
    } catch (error) {
      console.error("Erreur PATCH:", error);
      showSnackbar("Erreur lors de l'enregistrement", "error");
      return false;
    }
  };

  const handleSaveRequestCREATE = async () => {
    const newElement = elements.find(
      (el) => el.id === String(modifiedElementId)
    );
    const id_texture = getIdTextureFromCookie();
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/forms/texture/${id_texture}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newElement),
      });
      if (!response.ok)
        throw new Error("Erreur lors de la création de l'élément");
      showSnackbar("Erreur lors de la création de l'élément", "error");
      return true;
    } catch (error) {
      console.error("Erreur POST:", error);
      showSnackbar("Erreur lors de l'enregistrement", "error");
      return false;
    }
  };

  const handleSaveRequestDELETE = async () => {
    if (!modifiedElementId) return false;
    console.log("DELETE - Suppression de l'élément avec ID", modifiedElementId);
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/forms/${modifiedElementId}`,
        {
          method: "DELETE",
        }
      );
      if (!response.ok)
        throw new Error("Erreur lors de la suppression de l'élément");
      showSnackbar("Erreur lors de la suppression de l'élément", "error");
      return true;
    } catch (error) {
      console.error("Erreur DELETE:", error);
      showSnackbar("Erreur DELETE", "error");
      return false;
    }
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <div className="flex h-screen bg-gray-900 text-white">
        {/*       
//#region NavBar 
*/}

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          padding={1}
          bgcolor="gray.800"
          borderBottom="1px solid gray"
          color="white"
          position="fixed"
          top={0}
          left={0}
          width="100%"
          zIndex={1000}
          height="64px"
        >
          <div className="flex items-center space-x-4">
            {/* Bouton Quitter */}
            <Tooltip title="Revenir à l'accueil" arrow>
              <button
                className="p-2 rounded hover:bg-gray-700"
                onClick={() => navigate(`/`)}
              >
                <ExitToAppIcon />
              </button>
            </Tooltip>

            {/* Bouton Sauvegarde */}
            <Tooltip title={isSaved ? "Enregistrer" : "Sauvegarder"} arrow>
              <button
                className="p-2 rounded hover:bg-gray-700"
                onClick={handleSave}
              >
                {isSaved ? <CheckCircleIcon /> : <SaveIcon />}
              </button>
            </Tooltip>

            {/* Switch Auto-Save */}
            <Tooltip title="Activer la sauvegarde automatique" arrow>
              <div className="flex items-center space-x-2">
                <span>Auto-Save</span>
                <Switch
                  checked={autoSave}
                  onChange={toggleAutoSave}
                  color="primary"
                />
              </div>
            </Tooltip>
          </div>

          <div className="flex items-center space-x-4">
            {/* Boutons pour les Formes */}
            <Tooltip title="Ajouter un cercle" arrow>
              <button
                className="p-2 rounded hover:bg-gray-700"
                onClick={() => handleAddShape("circle")}
              >
                <CircleIcon />
              </button>
            </Tooltip>

            <Tooltip title="Ajouter un rectangle" arrow>
              <button
                className="p-2 rounded hover:bg-gray-700"
                onClick={() => handleAddShape("rectangle")}
              >
                <RectangleIcon />
              </button>
            </Tooltip>

            <Tooltip title="Ajouter un triangle" arrow>
              <button
                className="p-2 rounded hover:bg-gray-700"
                onClick={() => handleAddShape("triangle")}
              >
                <ChangeHistoryIcon />
              </button>
            </Tooltip>

            <Tooltip title="Tracer une ligne de cercle" arrow>
              <button
                className="p-2 rounded hover:bg-gray-700"
                onClick={() =>
                  showSnackbar(
                    "Fonctionnalité tracage de ligne pas encore implémenter",
                    "info"
                  )
                }
              >
                <CreateIcon />
              </button>
            </Tooltip>

            {/* Range pour la Taille */}
            <div className="relative">
              <Tooltip title="Ajuster la taille des élément par défaut" arrow>
                <input
                  id="line-size-input"
                  value={lineSize}
                  onChange={handleInputChange}
                  onFocus={() => setDropdownVisible(true)}
                  onBlur={handleBlur}
                  className="p-2 bg-gray-700 text-white rounded focus:outline-none w-24"
                  placeholder="Size"
                />
              </Tooltip>

              {/* Liste déroulante */}
              {isDropdownVisible && (
                <ul
                  className="absolute bg-gray-700 text-white rounded shadow-lg max-h-80 overflow-y-auto w-24 mt-1"
                  style={{ zIndex: 1000 }}
                >
                  {exponentialValues.map((value) => (
                    <li
                      key={value}
                      onClick={() => handleValueSelect(value)}
                      className="px-4 py-2 hover:bg-gray-600 cursor-pointer"
                    >
                      {value}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Bouton Couleur */}
            <div className="relative">
              <Tooltip title="Couleur par défaut" arrow>
                <div className="flex items-center gap-2">
                  {/* Bouton pour ouvrir le color picker */}
                  <button
                    onClick={() => setColorPickerVisible(!isColorPickerVisible)}
                    style={{
                      backgroundColor: color,
                      width: "32px",
                      height: "32px",
                      borderRadius: "4px",
                      border: "1px solid #ccc",
                    }}
                  />
                  {/* Champ texte pour l'hexadécimal */}
                  <input
                    id="color-input"
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    onFocus={() => setColorPickerVisible(true)}
                    onBlur={handleBlurNavBar}
                    className="p-2 bg-gray-700 text-white rounded focus:outline-none w-32"
                    placeholder="#FFFFFF"
                  />
                </div>
              </Tooltip>

              {/* Color picker popup */}
              {isColorPickerVisible && (
                <div
                  className="absolute mt-2 p-2 bg-gray-800 rounded shadow-lg z-50"
                  style={{ top: "100%" }}
                >
                  <ChromePicker
                    color={color}
                    onChange={handleColorChangeNavBar}
                    disableAlpha
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Bouton Aide */}
            <Tooltip title="Page d'aide" arrow>
              <button
                className="p-2 rounded hover:bg-gray-700"
                onClick={() =>
                  showSnackbar(
                    "La documentation n'est pas encore en ligne en le sera a l'adresse /help",
                    "info"
                  )
                }
              >
                <HelpIcon />
              </button>
            </Tooltip>

            {/* Bouton calque */}
            <Tooltip
              title={gridBaseTexture ? "Masquer calque" : "Afficher calque"}
              arrow
            >
              <button
                className="p-2 rounded hover:bg-gray-700"
                onClick={HandleGridBaseTexture}
              >
                {gridBaseTexture ? <GridOffIcon /> : <GridOnIcon />}
              </button>
            </Tooltip>

            {/* Bouton Télécharger */}
            <Tooltip title="Télécharger la texture" arrow>
              <button
                className="p-2 rounded hover:bg-gray-700"
                onClick={handleDownload}
              >
                <GetAppIcon />
              </button>
            </Tooltip>

            {/* Bouton Preview */}
            <Tooltip title="Preview" arrow>
              <button
                className="p-2 rounded hover:bg-gray-700"
                onClick={handlePreview}
              >
                <VisibilityIcon />
              </button>
            </Tooltip>
          </div>
        </Box>

        {/*
//#endregion
//#region Sidebar
*/}

        <div className="flex flex-grow bg-gray-900 pt-16">
          <Box className="w-64 bg-gray-800 border-l border-gray-700 overflow-y-auto">
            <Typography variant="h6" className="p-4 text-white">
              Elements
            </Typography>

            <div
              className="p-4 space-y-2"
              style={{ minHeight: "100px" }}
              onDragOver={(e) => e.preventDefault()}
            >
              {elements
                .sort((a, b) => a.index - b.index)
                .map((el, index) => (
                  <div
                    key={el.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", index);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const draggedIndex = parseInt(
                        e.dataTransfer.getData("text/plain")
                      );
                      const targetIndex = index;

                      const updatedElements = [...elements];
                      const [draggedItem] = updatedElements.splice(
                        draggedIndex,
                        1
                      );
                      updatedElements.splice(targetIndex, 0, draggedItem);

                      const reindexedElements = updatedElements.map(
                        (item, idx) => ({
                          ...item,
                          index: idx + 1,
                        })
                      );

                      setElements(reindexedElements);

                      saveAndPrintOrder(reindexedElements);
                    }}
                    className="bg-gray-700 p-2 rounded shadow hover:bg-gray-600"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div
                      className="bg-gray-800 p-2 rounded cursor-grab mr-2"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        fontWeight: "bold",
                        minWidth: "30px",
                        height: "30px",
                      }}
                    >
                      <MoreVertIcon />
                    </div>
                    <div
                      className="cursor-pointer"
                      onClick={() => setSelectedElement(el)}
                      style={{ flexGrow: 1 }}
                    >
                      {el.name}
                    </div>
                  </div>
                ))}
            </div>
          </Box>
          {/*
//#endregion
//#region Edit Element
*/}
          {selectedElement && (
            <Box
              className="w-64 bg-gray-800 text-white border-l border-gray-700 relative"
              style={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
                width: "12%",
                zIndex: "10",
              }}
            >
              <Box className="flex justify-between items-center p-2 border-b border-gray-700">
                <Typography variant="h6">Edit Element</Typography>
                <IconButton
                  className="text-white"
                  onClick={() => setSelectedElement(null)}
                >
                  <CloseIcon sx={{ color: "#fff" }} />
                </IconButton>
              </Box>

              <Box
                style={{
                  flex: 1,
                  overflowY: "auto",
                  overflowX: "hidden",
                  padding: "16px",
                }}
              >
                <Typography variant="subtitle1" gutterBottom>
                  Color
                </Typography>

                <Box display="flex" alignItems="center" marginBottom="16px">
                  <Box
                    style={{
                      width: "30px",
                      height: "30px",
                      backgroundColor: selectedElement.color,
                      marginRight: "10px",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                    onClick={handleColorClick}
                  />

                  <TextField
                    label="Hex Color"
                    fullWidth
                    margin="normal"
                    value={selectedElement.color}
                    onChange={(e) =>
                      setSelectedElement({
                        ...selectedElement,
                        color: e.target.value,
                      })
                    }
                    InputLabelProps={{ style: { color: "white" } }}
                    InputProps={{ style: { color: "white" } }}
                  />
                </Box>

                <Popover
                  open={open}
                  anchorEl={anchorEl}
                  onClose={handleClosePopover}
                  anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "left",
                  }}
                  transformOrigin={{
                    vertical: "top",
                    horizontal: "left",
                  }}
                >
                  <ChromePicker
                    color={selectedElement.color}
                    onChangeComplete={handleColorChange}
                  />
                </Popover>

                <Typography variant="subtitle1" gutterBottom>
                  Position
                </Typography>
                {selectedElement.type === "circle" && (
                  <>
                    <TextField
                      label="X"
                      fullWidth
                      margin="normal"
                      type="number"
                      value={selectedElement.x}
                      onChange={(e) =>
                        updateElement("x", parseInt(e.target.value))
                      }
                      InputLabelProps={{ style: { color: "white" } }}
                      InputProps={{ style: { color: "white" } }}
                    />
                    <TextField
                      label="Y"
                      fullWidth
                      margin="normal"
                      type="number"
                      value={selectedElement.y}
                      onChange={(e) =>
                        updateElement("y", parseInt(e.target.value))
                      }
                      InputLabelProps={{ style: { color: "white" } }}
                      InputProps={{ style: { color: "white" } }}
                    />
                  </>
                )}
                {selectedElement.type === "rectangle" && (
                  <>
                    <TextField
                      label="X (Top Left)"
                      fullWidth
                      margin="normal"
                      type="number"
                      value={selectedElement.x}
                      onChange={(e) =>
                        updateElement("x", parseInt(e.target.value))
                      }
                      InputLabelProps={{ style: { color: "white" } }}
                      InputProps={{ style: { color: "white" } }}
                    />
                    <TextField
                      label="Y (Top Left)"
                      fullWidth
                      margin="normal"
                      type="number"
                      value={selectedElement.y}
                      onChange={(e) =>
                        updateElement("y", parseInt(e.target.value))
                      }
                      InputLabelProps={{ style: { color: "white" } }}
                      InputProps={{ style: { color: "white" } }}
                    />
                  </>
                )}
                {selectedElement.type === "triangle" && (
                  <>
                    {selectedElement.points.map((point, index) => (
                      <Box key={index} className="mt-2">
                        <Typography variant="body2">
                          Point {index + 1}
                        </Typography>
                        <TextField
                          label="X"
                          fullWidth
                          margin="normal"
                          type="number"
                          value={point.x}
                          onChange={(e) =>
                            updateTrianglePoint(
                              index,
                              "x",
                              parseInt(e.target.value)
                            )
                          }
                          InputLabelProps={{ style: { color: "white" } }}
                          InputProps={{ style: { color: "white" } }}
                        />
                        <TextField
                          label="Y"
                          fullWidth
                          margin="normal"
                          type="number"
                          value={point.y}
                          onChange={(e) =>
                            updateTrianglePoint(
                              index,
                              "y",
                              parseInt(e.target.value)
                            )
                          }
                          InputLabelProps={{ style: { color: "white" } }}
                          InputProps={{ style: { color: "white" } }}
                        />
                      </Box>
                    ))}
                  </>
                )}

                {(selectedElement.type === "circle" ||
                  selectedElement.type === "rectangle") && (
                  <>
                    <Typography variant="subtitle1" gutterBottom>
                      Dimension
                    </Typography>
                    {selectedElement.type === "circle" && (
                      <TextField
                        label="Radius"
                        fullWidth
                        margin="normal"
                        type="number"
                        value={selectedElement.rayon}
                        onChange={(e) =>
                          updateElement("rayon", parseInt(e.target.value))
                        }
                        InputLabelProps={{ style: { color: "white" } }}
                        InputProps={{ style: { color: "white" } }}
                      />
                    )}
                    {selectedElement.type === "rectangle" && (
                      <>
                        <TextField
                          label="Width"
                          fullWidth
                          margin="normal"
                          type="number"
                          value={selectedElement.width}
                          onChange={(e) =>
                            updateElement("width", parseInt(e.target.value))
                          }
                          InputLabelProps={{ style: { color: "white" } }}
                          InputProps={{ style: { color: "white" } }}
                        />
                        <TextField
                          label="Height"
                          fullWidth
                          margin="normal"
                          type="number"
                          value={selectedElement.height}
                          onChange={(e) =>
                            updateElement("height", parseInt(e.target.value))
                          }
                          InputLabelProps={{ style: { color: "white" } }}
                          InputProps={{ style: { color: "white" } }}
                        />
                      </>
                    )}
                  </>
                )}
                <Button
                  variant="contained"
                  color="error"
                  className="w-full"
                  onClick={() => handleRemoveShape(selectedElement.id)}
                >
                  Delete element
                </Button>
              </Box>
            </Box>
          )}
        </div>

        {/*
//#endregion
//#region Zone déssin
*/}
        <div className="absolute top-16 bottom-0 left-64 right-0 overflow-hidden bg-emerald-950 flex justify-center">
          <TransformWrapper
            doubleClick={{ excluded: [], step: 0.7 }}
            panning={{ activationKeys: [], excluded: [] }}
            pinch={{ excluded: [], step: 5 }}
            wheel={{
              activationKeys: [],
              excluded: [],
              smoothStep: 0.001,
              step: 0.2,
            }}
            limitToBounds={false}
            minScale={0.2}
            maxScale={5}
            initialScale={0.5}
            centerOnInit={true}
          >
            <TransformComponent>
              <div
                style={{
                  width: "2048px",
                  height: "2048px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: color,
                  transform: "translate(0, -50%)",
                }}
              >
                {gridBaseTexture && carfull_name && (
                  <img
                    src={`/model/Texture/${carfull_name}.png`}
                    alt="calque"
                    className="absolute z-10 w-full h-full object-contain select-none"
                  />
                )}

                {imageData && (
                  <img
                    src={`${imageData}`}
                    alt="Rendu direct"
                    className="absolute z-0 w-full h-full object-contain select-none"
                  />
                )}
              </div>
            </TransformComponent>
          </TransformWrapper>
        </div>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={3000}
          onClose={closeSnackbar}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            onClose={closeSnackbar}
            severity={snackbar.severity}
            sx={{ width: "100%" }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </div>
    </ThemeProvider>
  );
}
