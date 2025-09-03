import React, { useState } from "react";

import backgroundLogin from "../images/background-login.jpg";


import { useNavigate } from "react-router-dom";

import axios from "axios";

import "../styles/contacto.css";

const Contacto = () => {

    const [mensaje, setMensaje] = useState("");
    const [enviado, setEnviado] = useState(false);
    const [fallo, setFallo] = useState(false);

    const navigate = useNavigate();
    
    const handleSubmit = (e) => {
        e.preventDefault();

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Debes iniciar sesión para enviar un mensaje.");
            navigate("/login");
            return;
        }

        axios.post(
            "http://localhost:5000/enviarMensajeContacto",
            { mensaje: mensaje },
            {
                headers: {
                    Authorization: localStorage.getItem("token"),
                },
            }
        )
            .then((response) => {

                setEnviado(true);
                setMensaje("");
            })
            .catch((error) => {
                console.error("Error al enviar mensaje:", error);
                alert("Error al enviar mensaje");
            });
    };

    return (
        <section id="contacto"
            style={{
                backgroundImage: `url(${backgroundLogin})`,
                backgroundSize: "cover",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center",
            }}>
            <div className="contacto-container">
                <p className="subtitulo">
                    ¿Tenés alguna duda o querés compartir algo? Envíanos un mensaje.
                </p>

                {enviado && <p className="exito">¡Mensaje enviado! Gracias por contactarte.</p>}
                 {fallo && <p className="fallo">Error al enviar el mensaje.</p>}

                <form onSubmit={handleSubmit} className="formContacto">

                    <textarea
                        placeholder="Escribí tu mensaje..."
                        value={mensaje}
                        onChange={(e) => setMensaje(e.target.value)}
                        required
                        rows={5}
                        className="input"
                        style={{ resize: "none" }}
                    />
                    <button type="submit" className="boton">
                        Enviar
                    </button>
                </form>

            </div>
        </section>
    );
};


export default Contacto;