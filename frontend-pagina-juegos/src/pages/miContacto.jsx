import React, { useState } from "react";
import "../styles/miContacto.css";

import miCV from "../images/miCV.jpg";


import pdfCV from "../archives/CV-IgnacioBalastegui.pdf";

import backgroundPagina from "../images/background-pagina.jpg";


const miContacto = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleImageClick = () => {
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    return (
        <section id="contacto">
            <div className="seccion-contacto"
                style={{
                    backgroundImage: `url(${backgroundPagina})`,
                    backgroundSize: "cover",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "center"
                }}>
                <div className="CV">
                    <img
                        src={miCV}
                        alt="mi CV"
                        className="cv-image"
                        onClick={handleImageClick}
                    />

                    {isModalOpen && (
                        <div className="modalContact" onClick={closeModal}>
                            <div className="modalContact-content">
                                <img src={miCV} alt="mi CV" />
                            </div>
                        </div>
                    )}

                    <a
                        href={pdfCV}
                        download="Ignacio_Balastegui_CV.pdf"
                        className="download-link"
                    >
                        Descargar
                    </a>
                </div>

                <div className="contact-link">
                    <div>
                        <h2>Email</h2>
                        <p>ignaciobalastegui@hotmail.com</p>
                    </div>

                    <div className="redes">
                        <h2>Redes Sociales</h2>
                        <div>
                            <p>
                                LinkedIn{" "}
                                <a
                                    href="https://www.linkedin.com/in/ignacio-gabriel-balastegui-709027267/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                  <i class="fa-brands fa-linkedin"></i>
                                </a>
                            </p>
                            <p>
                                Github{" "}
                                <a
                                    href="https://github.com/Ignacio6123?tab=repositories"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <i class="fa-brands fa-github"></i>
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

        </section>
    );
};

export default miContacto;