import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import axios from "axios";

import backgroundLogin from "../images/background-login.jpg";
import "../styles/login.css";

//import { useAuth } from '../components/authContext';

const Login = () => {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [repeatPassword, setRepeatPassword] = useState('');
    const [isLogin, setIsLogin] = useState(true);

    const [error, setError] = useState([]);
    const navigate = useNavigate();

    // Validar email
    const validateEmail = (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        //const emailExists = users.some(user => user.email === email);

        //const userFound = users.find(user => user.email === email && user.password === password);

        if (!isLogin) {
            if (password !== repeatPassword) {
                setError("Las contraseñas no coinciden");
                return;
            }

           /* if (emailExists) {
                setError("el mail ingresado ya existe");
                return;
            }*/

            console.log("paso las validaciones")
            // Registrar usuario
            try {
                await axios.post("http://localhost:5000/register", { email, password });
                alert("Usuario registrado correctamente");
                setEmail('');
                setPassword('');
                setRepeatPassword('');
                setError('');

                navigate('/juegos');
            } catch (error) {
                //console.error("Error al registrar usuario:", error);
                setError("Hubo un error al registrar el usuario");
                return;
            }
        } else{
            try {
                await axios.post("http://localhost:5000/login", { email, password })
                .then((response) => {
                    localStorage.setItem("token", response.data.token);
                    localStorage.setItem("tokenExpiry", Date.now() + 60 * 60 * 1000); 
                    setEmail('');
                    setPassword('');
                    setError('');
                    navigate("/juegos");
                  })
            } catch (error) {
                if (error.response && error.response.status === 401) {
                    setError(error.response.data);
                    return;
                  } else {
                    setError("Ocurrió un error al iniciar sesión.");
                    return;
                  }
            }
        }
    };

    const toggleForm = () => {
        setIsLogin(!isLogin);
        setEmail('');
        setPassword('');
        setRepeatPassword('');
        setError('');
    };


    return (
        <section id="login"  style={{
            backgroundImage: `url(${backgroundLogin})`,
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
        }}>
            <div className={`loginSection ${isLogin ? "login-active" : "register-active"}`}>

                <form onSubmit={handleSubmit} className="form">
                    <h2>{isLogin ? "Iniciar Sesión" : "Registrarse"}</h2>

                    <div>
                        <label>Correo Electrónico:</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="ej: johndoe@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        //noValidate
                        />
                    </div>

                    <div>
                        <label>Contraseña:</label>
                        <input
                            type="password"
                            id="password"
                            placeholder="Ingresar contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        //noValidate
                        />
                    </div>

                    {!isLogin && (

                        <div>
                            <label>Confirmar Contraseña:</label>
                            <input
                                type="password"
                                id="confirm-password"
                                placeholder="Volver a ingresar contraseña"
                                value={repeatPassword}
                                onChange={(e) => setRepeatPassword(e.target.value)}
                                required
                            //noValidate
                            />
                        </div>

                    )}

                    {error ? <p className="error">{error}</p> : ""}
                    <button type="submit">{isLogin ? "Ingresar" : "Registrar"}</button>

                    <p className="toggleText">
                        {isLogin ? "¿No tienes cuenta?  " : "¿Ya tienes cuenta?  "}
                        <span onClick={toggleForm} className="toggleLink">
                            {isLogin ? "Regístrate" : "Inicia sesión"}
                        </span>
                    </p>
                </form>


            </div>
        </section>
    );
};

export default Login;