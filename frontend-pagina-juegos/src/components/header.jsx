import React, { useEffect, useState } from 'react';
import '../styles/header.css';

import { useLocation, useNavigate } from "react-router-dom";

const Header = () => {

  const location = useLocation();
  const currentPath = location.pathname;

  const navigate = useNavigate();

  const [estaLogueado, setEstaLogueado] = useState(() => !!localStorage.getItem("token"));

  useEffect(() => {
    const token = localStorage.getItem("token");
    const expiry = localStorage.getItem("tokenExpiry");
    if (token && expiry && Date.now() < parseInt(expiry)) {
      setEstaLogueado(true);
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("tokenExpiry");
      setEstaLogueado(false);
    }
  }, []);

  const authPages = ["/login", "/miContacto"];

  const isAuthPage = authPages.includes(currentPath);


  if (isAuthPage) {
    return (
      <header className="auth-header">
        <a href="/" className="logo">Game X World</a>
      </header>
    );
  }


  const handleCerrarSesion = () => {
    localStorage.clear();
    setEstaLogueado(false);
    navigate("/");
  };

  return (
    <header>
      <a href="/" className="logo">Game X World</a>

      <input type="checkbox" id="menu" />

      <label htmlFor="menu">
        <i className="fa-solid fa-bars menu-icono"></i>
      </label>


      <ul className="nav">

        <li><a href="/">Inicio</a></li>
        <li><a href="/juegos">Juegos</a></li>

        {estaLogueado && <li><a href="/favoritos">Favoritos</a></li>}

        <li><a href="/contacto">Contacto</a></li>

      </ul>
      <div className="login">
        {estaLogueado ? (
          <a className="siLogueado" onClick={handleCerrarSesion} href="/">Cerrar sesión</a>
        ) : (
          <a href="/login">Iniciar sesión</a>
        )}
      </div>
    </header>
  );
};

export default Header;