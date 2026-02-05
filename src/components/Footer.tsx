import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <img src="/Home Crown.png" alt="Home Crown Real Estate" className="footer-logo-img" />
            <span className="footer-logo-text">Home Crown <span>Real Estate</span></span>
          </Link>
          <p className="footer-tagline">
            Your trusted partner for premium properties and off-plan developments.
          </p>
          <p className="footer-address">
            Office 0151, 4th Floor, Rasis Business Tower, Al Barsha 1, Dubai
          </p>
        </div>
        <div className="footer-links">
          <div className="footer-col">
            <h4>Explore</h4>
            <Link to="/properties">Properties</Link>
            <Link to="/off-plan">Off-Plan</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {year} Home Crown Real Estate. All rights reserved.</p>
      </div>
    </footer>
  )
}
