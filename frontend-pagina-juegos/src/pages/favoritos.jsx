import React, { useEffect, useState } from 'react';

import "../styles/favoritos.css"

import axios from 'axios';

import backgroundPagina from "../images/background-pagina.jpg";

const Favoritos = () => {

  const [favoritos, setFavoritos] = useState([]);

  useEffect(() => {

    axios.get("http://localhost:5000/favoritos", {
      headers: {
        Authorization: localStorage.getItem("token")
      }
    })
      .then((response) => {
        const juegosProcesados = response.data.map(game => ({
          ...game,
          imagen_portada_juego: game.imagen_portada_juego
            ? `data:image/jpeg;base64,${game.imagen_portada_juego}`
            : ""
        }));
        setFavoritos(juegosProcesados);
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
      });
  }, []);


  const deleteFav = (game) => {
    axios.delete(`http://localhost:5000/deleteFavoritos/${game.juego_id}`, {
      headers: {
        Authorization: localStorage.getItem("token"),
      },
    })
      .then((response) => {
        // Actualizar lista después de borrar
        setFavoritos((prev) => prev.filter((fav) => fav.juego_id !== game.juego_id));
        alert("Juego borrado de favoritos");
      })
      .catch((error) => {
        console.error("Error al borrar favorito:", error);
        alert("Error al borrar el juego seleccionado");
      });
  };


  return (
    <section id="favoritos" style={{
      backgroundImage: `url(${backgroundPagina})`,
      backgroundSize: "cover",
      backgroundRepeat: "no-repeat",
      backgroundPosition: "center"
    }}>

      <div className="favoritos-lista">
        {favoritos.length > 0 ? (
          <ul>
            {favoritos.map((fav) => (
              <li key={fav.id_favorito}>
                <img src={fav.imagen_portada_juego} alt={fav.nombre_juego} />
                <button onClick={() => deleteFav(fav)}>Quitar</button>
              </li>
            ))}
          </ul>
        ) : (
          <p>No tienes juegos favoritos.</p>
        )}
      </div>
    </section>
  );
};

export default Favoritos;