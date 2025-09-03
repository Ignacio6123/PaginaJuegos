import React, { useEffect, useState } from 'react';

import { useNavigate } from "react-router-dom";

import axios from "axios";

import '../styles/juegos.css';

import backgroundPagina from "../images/background-pagina.jpg";
import cerrar from "../images/cerrar.png";

const Juegos = () => {

    const [gamesBD, setGames] = useState([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedGame, setSelectedGame] = useState(null);

    const [isVideoOpen, setIsVideoOpen] = useState(false);
    const [videoUrl, setVideoUrl] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        axios.get("http://localhost:5000/games")
            .then((response) => {

                const juegosProcesados = response.data.map(game => ({
                    ...game,

                    imagen_portada_juego: game.imagen_portada_juego
                        ? `data:image/jpeg;base64,${game.imagen_portada_juego}`
                        : ""
                }));

                setGames(juegosProcesados);
            })
            .catch((error) => {
                console.error("Error fetching data:", error);
            });
    }, []);


    const handleImageClick = (game) => {
        setSelectedGame(game);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedGame(null);
    };

    const handleVideoClick = () => {
        setIsVideoOpen(true);
    };

    const changeVideo = (nuevaUrl) => {
        setVideoUrl(nuevaUrl);
    };


    const closeVideo = () => {
        setIsVideoOpen(false);
    };

    const addToFavorites = (game) => {

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Debes iniciar sesión para agregar a favoritos.");
            navigate("/login");
            return;
        }

        axios.post(
            "http://localhost:5000/addFavoritos",
            { id_juego: game.id_juego },
            {
                headers: {
                    Authorization: localStorage.getItem("token"),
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
        <section id="juegos">
            <div className="seccion-juegos"
                style={{
                    backgroundImage: `url(${backgroundPagina})`,
                    backgroundSize: "cover",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "center"
                }}>

                <div className="listaJuegos">
                    {gamesBD.map((game) => (
                        <div key={game.id_juego}>
                            <img
                                src={game.imagen_portada_juego}
                                alt={`Portada juego ${game.nombre_juego}`}
                                onClick={() => handleImageClick(game)}
                            />
                        </div>
                    ))}
                </div>

                {isModalOpen && selectedGame && (
                    <div className="modal">
                        <img className="coverModal" src={selectedGame.imagen_portada_juego} alt={selectedGame.nombre_juego} />
                        <div className="modal-content">
                            <h4>
                                <span>{selectedGame.año_lanzamiento_juego}</span>
                                <span>{selectedGame.clasificacion_juego}</span>
                                <span>${selectedGame.precio_juego}</span>
                                <span>{selectedGame.desarrollador_juego}</span>
                            </h4>
                            <p>{selectedGame.descripcion_juego}</p>
                            <div className="modalBoton">
                                <button onClick={() => {
                                    changeVideo(selectedGame.trailer_juego);
                                    handleVideoClick();
                                }}>ver trailer</button>
                                <button onClick={() => addToFavorites(selectedGame)}>agregar a favoritos</button>
                            </div>
                            <button className="atras" onClick={closeModal}>atras</button>
                        </div>
                    </div>
                )}

                {isVideoOpen && selectedGame && (
                    <div className="modal">
                        <div className="trailer active">
                            <iframe
                                id="videoTrailer"
                                src={`https://www.youtube.com/embed/${videoUrl}`}
                                title="YouTube video player"
                                frameborder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerpolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                            ></iframe>
                            <img className="cerrar" src={cerrar}
                                alt="Cerrar tráiler"
                                onClick={closeVideo} />
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Juegos;