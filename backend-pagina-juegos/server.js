const express = require("express");
const mysql = require("mysql");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const JWT_SECRET = "tokenSecreto";

// Configuración de la base de datos
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "pagina_juegos_xbox",
});


// Endpoint para agregar un usuario
/*app.post("/add-user", (req, res) => {
    const { email_usuario, password_usuario } = req.body; // Datos enviados desde el frontend
    const query = "INSERT INTO usuarios (email_usuario, password_usuario) VALUES (?, ?)";
    db.query(query, [ email_usuario,password_usuario], (err/*, result*) => {
        if (err) {
            console.error("Error al agregar usuario:", err);
            res.status(500).send("Error al agregar usuario");
        } else {
            res.status(200).send("Usuario agregado correctamente");
        }
    });
});*/

// Endpoint para obtener usuarios
app.get("/users", (req, res) => {
    db.query("SELECT * FROM usuarios", (err, results) => {
        if (err) {
            console.error(err);
            res.status(500).send("Error en el servidor");
        } else {
            res.json(results);
        }
    });
});


//endpoint para loguearse
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    db.query("SELECT * FROM usuarios WHERE email_usuario = ?", [email], async (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error en el servidor");
        }

        if (results.length === 0) {
            return res.status(401).send("Usuario no encontrado");
        }

        const usuario = results[0];

        try {
            const match = await bcrypt.compare(password, usuario.password_usuario);

            if (match) {
                const token = jwt.sign(
                    { id: usuario.id_usuario, email: usuario.email_usuario }, // payload
                    JWT_SECRET,
                    { expiresIn: "1h" } // caducidad del token
                );

                res.json({
                    success: true,
                    message: "Login exitoso",
                    user: { id: usuario.id_usuario, email: usuario.email_usuario },
                    token
                });
            } else {
                res.status(401).send("Contraseña incorrecta");
            }
        } catch (error) {
            console.error(error);
            res.status(500).send("Error al verificar la contraseña");
        }
    });
});


//endpoint para registrarse
app.post("/register", async (req, res) => {
    const { email, password } = req.body;

    try {
        db.query("SELECT * FROM usuarios WHERE email_usuario = ?", [email], async (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).send("Error en el servidor al verificar email");
            }

            if (results.length > 0) {
                return res.status(409).send("El email ya está registrado");
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            db.query(
                "INSERT INTO usuarios (email_usuario, password_usuario) VALUES (?, ?)",
                [email, hashedPassword],
                (err, results) => {
                    if (err) {
                        console.error(err);
                        return res.status(500).send("Error en el servidor al registrar usuario");
                    }

                    const userId = results.insertId;

                    const token = jwt.sign(
                        { id: userId, email: email }, // payload
                        JWT_SECRET,
                        { expiresIn: "1h" } // caducidad del token
                    );

                    res.json({
                        success: true,
                        message: "Login exitoso",
                        user: { id: userId, email: email },
                        token
                    });



                    res.json({ success: true });
                }
            );
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Error al procesar la solicitud");
    }
});


app.get("/gamesHome", (req, res) => {
    db.query("SELECT * FROM juegos LIMIT 4", (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error en el servidor");
        }

        const juegosConImagenes = results.map((juego) => ({
            ...juego,
            imagen_portada_juego: juego.imagen_portada_juego ? juego.imagen_portada_juego.toString('base64') : null,
            imagen_titulo_juego: juego.imagen_titulo_juego ? juego.imagen_titulo_juego.toString('base64') : null,
            imagen_fondo_juego: juego.imagen_fondo_juego ? juego.imagen_fondo_juego.toString('base64') : null
        }));


        res.json(juegosConImagenes);
    });
});

//endpoint para traer juegos
app.get("/games", (req, res) => {
    db.query("SELECT * FROM juegos", (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error en el servidor");
        }

        // Convertimos imágenes a Base64 si existen
        const juegosConImagenes = results.map((juego) => ({
            ...juego,
            imagen_portada_juego: juego.imagen_portada_juego ? juego.imagen_portada_juego.toString('base64') : null,
            /* imagen_titulo_juego: juego.imagen_titulo_juego ? juego.imagen_titulo_juego.toString('base64') : null,
             imagen_fondo_juego: juego.imagen_fondo_juego ? juego.imagen_fondo_juego.toString('base64') : null*/
        }));

        res.json(juegosConImagenes);
    });
});


// Endpoint para obtener favoritos
app.get("/favoritos", (req, res) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).send("Token no proporcionado");
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).send("Token inválido");
        }

        const userId = decoded.id;

        db.query(
            "SELECT favoritos.id_favorito, usuarios.id_usuario AS usuario_id, juegos.id_juego AS juego_id, " +
            "juegos.nombre_juego, juegos.año_lanzamiento_juego, " +
            "juegos.clasificacion_juego, juegos.precio_juego, " +
            "juegos.desarrollador_juego, juegos.descripcion_juego, " +
            "juegos.imagen_portada_juego, juegos.trailer_juego " +
            "FROM favoritos JOIN juegos ON juegos.id_juego = favoritos.id_juego " +
            "LEFT JOIN usuarios on favoritos.id_usuario = usuarios.id_usuario " +
            "WHERE usuarios.id_usuario = ?",
            [userId],
            (err, results) => {
                if (err) {
                    console.error(err);
                    res.status(500).send("Error en el servidor");
                } else {

                    // Convertimos imágenes a Base64 si existen
                    const juegosConImagenes = results.map((juego) => ({
                        ...juego,
                        imagen_portada_juego: juego.imagen_portada_juego ? juego.imagen_portada_juego.toString('base64') : null,
                        /* imagen_titulo_juego: juego.imagen_titulo_juego ? juego.imagen_titulo_juego.toString('base64') : null,
                         imagen_fondo_juego: juego.imagen_fondo_juego ? juego.imagen_fondo_juego.toString('base64') : null*/
                    }));
                    res.json(juegosConImagenes);
                }
            }
        );
    });
});


// Endpoint para agregar a favoritos
app.post("/addFavoritos", (req, res) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).send("Token no proporcionado");
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).send("Token inválido");
        }

        const userId = decoded.id;
        const { id_juego } = req.body;

        if (!id_juego) {
            return res.status(400).send("id_juego es requerido");
        }

        // Verificar si ya existe el favorito
        db.query(
            "SELECT * FROM favoritos WHERE id_usuario = ? AND id_juego = ?",
            [userId, id_juego],
            (err, results) => {
                if (err) {
                    console.error(err);
                    return res.status(500).send("Error en la verificación de favorito");
                }

                if (results.length > 0) {
                    return res.status(409).send("Juego ya está en favoritos");
                }

                // Si no existe, insertarlo
                db.query(
                    "INSERT INTO favoritos (id_usuario, id_juego) VALUES (?, ?)",
                    [userId, id_juego],
                    (err, result) => {
                        if (err) {
                            console.error(err);
                            return res.status(500).send("Error al insertar favorito");
                        }
                        res.status(201).send("Juego agregado a favoritos");
                    }
                );
            }
        );
    });
});

// Endpoint para borrar favoritos
app.delete("/deleteFavoritos/:id_juego", (req, res) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).send("Token no proporcionado");
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).send("Token inválido");
        }

        const userId = decoded.id;
        const { id_juego } = req.params;

        if (!id_juego) {
            return res.status(400).send("id_juego es requerido");
        }

        db.query(
            "DELETE FROM favoritos WHERE id_usuario = ? AND id_juego = ?",
            [userId, id_juego],
            (err, result) => {
                if (err) {
                    console.error(err);
                    return res.status(500).send("Error al borrar favorito");
                }
                res.status(201).send("Juego borrado de favoritos");
            }
        );
    });
});


// Endpoint para enviar mensaje de contacto
app.post("/enviarMensajeContacto", (req, res) => {
    const token = req.headers.authorization;
    const { mensaje } = req.body;

    if (!token) {
        return res.status(401).send("Token no proporcionado");
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).send("Token inválido");
        }

        const userId = decoded.id;

        if (!userId) {
            return res.status(400).send("id_usuario es requerido");
        }

        db.query(
            "INSERT INTO contactos (id_usuario, mensaje) VALUES (?, ?)",
            [userId, mensaje],
            (err, result) => {
                if (err) {
                    console.error(err);
                    return res.status(500).send("Error al enviar mensaje de contacto");
                }
                res.status(201).send("Mensaje enviado a contacto");
            }
        );
    });
});

// Servidor escuchando en el puerto 5000
app.listen(5000, () => {
    console.log("Servidor corriendo en http://localhost:5000");
});