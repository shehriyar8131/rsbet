import { Link } from 'react-router-dom'
import './NotFound.css'

export default function NotFound() {
  return (
    <div className="nf">
      {/* orbs */}
      <div className="nf-orb nf-orb1" />
      <div className="nf-orb nf-orb2" />
      <div className="nf-orb nf-orb3" />

      <div className="nf-box">
        {/* logo */}
        <img src="/favico.png" alt="RsBetExch" className="nf-logo" />

        {/* 404 */}
        <div className="nf-code">
          <span className="nf-4a">4</span>
          <span className="nf-0">0</span>
          <span className="nf-4b">4</span>
        </div>

        {/* divider */}
        <div className="nf-line" />

        <h2 className="nf-title">Page Not Found</h2>
        <p className="nf-msg">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <Link to="/User/Login" className="nf-btn">
          <span className="nf-btn-shine" />
          <i className="bi bi-house-fill" />
          &nbsp;Back to Login
        </Link>
      </div>
    </div>
  )
}
