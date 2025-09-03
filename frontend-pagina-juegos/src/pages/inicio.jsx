import React, { useState, useEffect } from 'react';
import '../styles/inicio.css';
import axios from "axios";
import cerrar from "../images/cerrar.png";


const Inicio = () => {
    const [games, setGames] = useState([]);
    const [backgroundImage, setBackgroundImage] = useState(null);
    const [activeGameIndex, setActiveGameIndex] = useState(0);
    const [isTrailerVisible, setIsTrailerVisible] = useState(false);
    const [videoUrl, setVideoUrl] = useState("");

    useEffect(() => {
        axios.get("http://localhost:5000/gamesHome")
            .then((response) => {
                const juegosProcesados = response.data.map(game => ({
                    ...game,
                    imagen_portada_juego: game.imagen_portada_juego
                        ? `data:image/jpeg;base64,${game.imagen_portada_juego}`
                        : "",
                    imagen_titulo_juego: game.imagen_titulo_juego
                        ? `data:image/jpeg;base64,${game.imagen_titulo_juego}`
                        : "",
                    imagen_fondo_juego: game.imagen_fondo_juego
                        ? `data:image/jpeg;base64,${game.imagen_fondo_juego}`
                        : ""
                }));

                setGames(juegosProcesados);
                if (juegosProcesados.length > 0) {
                    setActiveGameIndex(0);
                    setBackgroundImage(juegosProcesados[0].imagen_fondo_juego);
                }
            })
            .catch((error) => {
                console.error("Error al obtener los juegos: ", error);
            });
    }, []);

    const handleImageClick = (image, index) => {
        setBackgroundImage(image);
        setActiveGameIndex(index);
    };

    const toggleVideo = () => {
        setIsTrailerVisible(prev => !prev);
    };

    const changeVideo = (nuevaUrl) => {
        setVideoUrl(nuevaUrl);
    };
    
    const addToFavorites = (game) => {
        const token = localStorage.getItem("token");
    
        if (!token) {
            alert("Debes iniciar sesión para agregar a favoritos.");
            window.location.href = "/login";
            return;
        }
    
        axios.post(
            "http://localhost:5000/addFavoritos",
            { id_juego: game.id_juego },
            {
                headers: {
                    Authorization: token,
                },
            }
        )
        .then((response) => {
            alert("Juego agregado a favoritos");
        })
        .catch((error) => {
            console.error("Error al agregar favorito:", error);
            alert("Error al agregar el juego");
        });
    };

    return (
        <section id="inicio">
            <div className="banner" style={{ backgroundImage: `url(${backgroundImage})` }}>
                <div id="games-container">
                    {games.map((game, index) => (
                        <div
                            key={game.id_juego}
                            className={`content ${game.id_juego} ${activeGameIndex === index ? 'active' : ''}`}
                        >
                            <img src={game.imagen_titulo_juego} alt={`Título ${game.nombre_juego}`} className="tituloJuego" />
                            <h4>
                                <span>{game.año_lanzamiento_juego}</span>
                                <span>{game.clasificacion_juego}</span>
                                <span>${game.precio_juego}</span>
                                <span>{game.desarrollador_juego}</span>
                            </h4>
                            <p>{game.descripcion_juego}</p>
                            <div className="boton">
                                <button onClick={() => {
                                    changeVideo(game.trailer_juego);
                                    toggleVideo();
                                }}>ver trailer</button>
                                <button onClick={() => addToFavorites(game)}>agregar a favoritos</button>
                            </div>
                        </div>
                    ))}
                </div>
                {<div className="carousel-box">
                    <div className="carousel">
                        {games.map((game, index) => (
                            <div
                                key={game.id_juego}
                                className={`carousel-item ${activeGameIndex === index
                                        ? "selected"
                                        : Math.abs(activeGameIndex - index) === 1
                                            ? "adjacent"
                                            : "hidden"
                                    }`}
                            >
                                <img
                                    src={game.imagen_portada_juego}
                                    alt={`Portada juego ${game.nombre_juego}`}
                                    onClick={() => handleImageClick(game.imagen_fondo_juego, index)}
                                />
                            </div>
                        ))}
                    </div>
                </div>}
            </div>
            {isTrailerVisible && (
                <div className="trailer active">
                    <iframe
                        id="videoTrailer"
                        src={`https://www.youtube.com/embed/${videoUrl}`}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                    ></iframe>
                    <img
                        className="cerrar"
                        src={cerrar}
                        alt="Cerrar tráiler"
                        onClick={toggleVideo}
                    />
                </div>
            )}
        </section>
    );
};

export default Inicio;