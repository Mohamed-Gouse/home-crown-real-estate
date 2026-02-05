import { useState } from 'react'
import './Contact.css'

export default function Contact() {
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Replace with your form submission (e.g. API call or form service)
    setSubmitted(true)
    setFormData({ name: '', email: '', phone: '', message: '' })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <div className="page contact-page">
      <header className="page-header">
        <h1 className="page-title">Contact Us</h1>
        <p className="page-subtitle">
          Get in touch for property enquiries, viewings, or off-plan investments.
        </p>
      </header>

      <div className="contact-grid">
        <div className="contact-info">
          <h2>Home Crown Real Estate</h2>
          <p>
            Your trusted partner for premium properties and off-plan developments.
          </p>
          <dl className="contact-details">
            <dt>Address</dt>
            <dd>Office 0151, 4th Floor, Rasis Business Tower, Al Barsha 1, Dubai</dd>
            <dt>Email</dt>
            <dd><a href="mailto:info@homecrownre.ae">info@homecrownre.ae</a></dd>
            <dt>Phone</dt>
            <dd><a href="tel:+971523298066">+971 52 329 8066</a></dd>
          </dl>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          {submitted && (
            <div className="form-success">
              Thank you. We’ll get back to you soon.
            </div>
          )}
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Your name"
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
            />
          </div>
          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+971 XX XXX XXXX"
            />
          </div>
          <div className="form-group">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              name="message"
              required
              rows={5}
              value={formData.message}
              onChange={handleChange}
              placeholder="How can we help?"
            />
          </div>
          <button type="submit" className="btn btn-primary">Send message</button>
        </form>
      </div>
    </div>
  )
}
