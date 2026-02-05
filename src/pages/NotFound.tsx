import { Link } from 'react-router-dom'
import './NotFound.css'

export default function NotFound() {
  return (
    <div className="not-found">
      <h1 className="not-found-title">404</h1>
      <p className="not-found-text">This page doesn’t exist.</p>
      <Link to="/" className="btn btn-primary">Back to home</Link>
    </div>
  )
}
