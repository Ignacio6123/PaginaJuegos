import React, { useState } from 'react';
import './App.css';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Header from './components/header.jsx';
import Footer from './components/footer.jsx';

import Inicio from "./pages/inicio.jsx";
import Juegos from "./pages/juegos.jsx";
import Login from "./pages/login.jsx";
import Contacto from "./pages/contacto";
import MiContacto from './pages/miContacto.jsx';
import Favoritos from "./pages/favoritos.jsx";

function App() {

  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/juegos" element={<Juegos />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/favoritos" element={<Favoritos />} />

        <Route path="/login" element={<Login />} />

        <Route path="/miContacto" element={<MiContacto />} />
      </Routes>
      <Footer />
    </Router>
  )
}

export default App;