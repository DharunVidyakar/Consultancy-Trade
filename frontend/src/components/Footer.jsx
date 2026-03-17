import { useNavigate } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  const navigate = useNavigate();

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3 className="footer-title">Vinayak Energies</h3>
            <p className="footer-tagline">
              Reliable Energy Trade & Consultancy Solutions
            </p>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li>
                <button
                  className="footer-link"
                  onClick={() => {
                    navigate("/");
                    setTimeout(() => scrollToSection("hero"), 100);
                  }}
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  className="footer-link"
                  onClick={() => {
                    navigate("/");
                    setTimeout(() => scrollToSection("about"), 100);
                  }}
                >
                  About
                </button>
              </li>
              <li>
                <button
                  className="footer-link"
                  onClick={() => {
                    navigate("/");
                    setTimeout(() => scrollToSection("contact"), 100);
                  }}
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Contact</h4>
            <div className="footer-contact">
              <p>
                <span className="footer-icon">📞</span>
                <span>+91 98765 43210</span>
              </p>
              <p>
                <span className="footer-icon">✉️</span>
                <span>info@vinayakenergies.com</span>
              </p>
              <p>
                <span className="footer-icon">📍</span>
                <span>India</span>
              </p>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            © {new Date().getFullYear()} Vinayak Energies. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

