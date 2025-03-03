import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Showroom from "./components/Showroom";
import TextureSelect from "./components/TextureSelect";
import Index from "./components/Index";
import Edit from "./components/Edit";
import ArScene from "./components/ArScene";

function App() {
  return (
    <Router>
      <div className="App h-screen">
        <Routes>
          <Route path="/Index" element={<Index />} />
          <Route path="/texture/:id_car" element={<TextureSelect />} />
          <Route path="/showroom" element={<Showroom />} />
          <Route path="/edit" element={<Edit />} />
          <Route path="/ar" element={<ArScene />} />
          <Route path="/*" element={<Index />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
