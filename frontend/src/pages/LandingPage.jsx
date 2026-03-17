import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./LandingPage.css";

export default function LandingPage() {
  return (
    <div className="landing-page">
      <Navbar />
      <main className="landing-content">
        {/* SECTION 1: HERO */}
        <section id="hero" className="hero-section">
          <div className="hero-container">
            <div className="hero-content">
              <h1 className="hero-title">
                <span className="hero-company">Vinayak Energies</span>
              </h1>
              <p className="hero-tagline">
                Reliable Energy Trade & Consultancy Solutions
              </p>
              <p className="hero-description">
                Vinayak Energies is a consultancy-driven trading firm
                specializing in structured purchase and sale trade management,
                transparency, and operational efficiency.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: ABOUT US */}
        <section id="about" className="section about-section">
          <div className="section-container">
            <h2 className="section-title">About Vinayak Energies</h2>
            <div className="section-content">
              <p>
                Vinayak Energies is a consultancy-based energy trade firm
                dedicated to providing exceptional service and reliable solutions
                in the energy trading sector.
              </p>
              <p>
                We focus on accurate trade records, transparency, and profit
                optimization. Our digitally enabled trade management system
                ensures efficient operations and seamless business processes.
              </p>
              <ul className="about-features">
                <li>
                  <span className="feature-icon">✓</span>
                  Consultancy-based energy trade solutions
                </li>
                <li>
                  <span className="feature-icon">✓</span>
                  Accurate trade records and transparency
                </li>
                <li>
                  <span className="feature-icon">✓</span>
                  Digitally enabled management system
                </li>
                <li>
                  <span className="feature-icon">✓</span>
                  Profit optimization strategies
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION 3: OWNER DETAILS */}
        <section id="owner" className="section owner-section">
          <div className="section-container">
            <h2 className="section-title">Owner & Management</h2>
            <div className="owner-card">
              <div className="owner-info">
                <h3 className="owner-name">Founder / Proprietor</h3>
                <p className="owner-role">Vinayak Energies</p>
                <p className="owner-description">
                  Leading with expertise in energy trading and consultancy,
                  ensuring reliable solutions and sustainable business growth.
                  Committed to transparency, efficiency, and excellence in every
                  transaction.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: CONTACT DETAILS */}
        <section id="contact" className="section contact-section">
          <div className="section-container">
            <h2 className="section-title">Contact Us</h2>
            <div className="contact-grid">
              <div className="contact-item">
                <div className="contact-icon">📞</div>
                <h4 className="contact-label">Phone</h4>
                <p className="contact-value">+91 98765 43210</p>
              </div>
              <div className="contact-item">
                <div className="contact-icon">✉️</div>
                <h4 className="contact-label">Email</h4>
                <p className="contact-value">info@vinayakenergies.com</p>
              </div>
              <div className="contact-item">
                <div className="contact-icon">📍</div>
                <h4 className="contact-label">Location</h4>
                <p className="contact-value">India</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

