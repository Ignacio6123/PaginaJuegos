import { Link } from "react-router-dom";
import '../styles/footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>Diseñado y desarrollado por Ignacio Balastegui</p>
        <ul className="footer-links">
          <li><Link to="/miContacto">Mi Contacto</Link></li>
        </ul>
      </div>
    </footer>
  );
};

export default Footer;