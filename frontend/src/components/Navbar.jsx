import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleRouteChange = () => {
      if (window.location.pathname !== "/") {
        setActiveSection("");
      }
    };
    handleRouteChange();
  }, []);

  const handleLoginClick = () => {
    if (isAuthenticated) {
      logout();
      navigate("/");
    } else {
      setShowLoginModal(true);
    }
  };

  const handleDashboardClick = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  };

  const scrollToSection = (sectionId) => {
    const currentPath = window.location.pathname;
    if (currentPath !== "/") {
      navigate("/");
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleNavClick = (sectionId) => {
    setActiveSection(sectionId);
    if (sectionId === "hero") {
      navigate("/");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      scrollToSection(sectionId);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["hero", "about", "contact"];
      const scrollPosition = window.scrollY + 100;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = document.getElementById(sections[i]);
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    if (window.location.pathname === "/") {
      window.addEventListener("scroll", handleScroll);
      handleScroll(); // Check initial position
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, []);

  return (
    <>
      <nav className={`navbar ${isScrolled ? "navbar-scrolled" : ""}`}>
        <div className="navbar-container">
          <div className="navbar-brand" onClick={() => navigate("/")}>
            <span className="navbar-logo">⚡</span>
            <span className="navbar-company">Vinayak Energies</span>
          </div>
          <div className="navbar-menu">
            <button
              className={`navbar-menu-item ${activeSection === "hero" ? "active" : ""}`}
              onClick={() => handleNavClick("hero")}
            >
              Home
            </button>
            <button
              className={`navbar-menu-item ${activeSection === "about" ? "active" : ""}`}
              onClick={() => handleNavClick("about")}
            >
              About
            </button>
            <button
              className={`navbar-menu-item ${activeSection === "contact" ? "active" : ""}`}
              onClick={() => handleNavClick("contact")}
            >
              Contact
            </button>
          </div>
          <div className="navbar-actions">
            {isAuthenticated && (
              <button
                className="navbar-dashboard-btn"
                onClick={handleDashboardClick}
              >
                Dashboard
              </button>
            )}
            <button className="navbar-login-btn" onClick={handleLoginClick}>
              {isAuthenticated ? "Logout" : "Login"}
            </button>
          </div>
        </div>
      </nav>
      {showLoginModal && (
        <LoginModal onClose={() => setShowLoginModal(false)} />
      )}
    </>
  );
}

function LoginModal({ onClose }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login: loginUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const result = loginUser(username, password);
    if (result.success) {
      onClose();
      navigate("/dashboard");
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="login-modal-backdrop" onClick={onClose}>
      <div className="login-modal" onClick={(e) => e.stopPropagation()}>
        <div className="login-modal-header">
          <h2>Login</h2>
          <button className="login-modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="login-error">{error}</div>}
          <div className="login-field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="login-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="login-submit-btn">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

