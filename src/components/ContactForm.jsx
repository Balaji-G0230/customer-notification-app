import React, { useState } from 'react';

// CRA-friendly base URL:
// - If REACT_APP_API_BASE is set, use it.
// - Otherwise use a relative path and let CRA's "proxy" forward to the backend.
const RAW_BASE = (process.env.REACT_APP_API_BASE || '').trim();
const API_BASE = RAW_BASE.replace(/\/+$/, ''); // strip trailing "/"

export default function ContactForm() {
  const [status, setStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = new FormData(form); // includes file automatically

    try {
      const url = `${API_BASE}/submit-form` || '/submit-form';
      const res = await fetch(url, {
        method: 'POST',
        body: payload, // let the browser set multipart boundary
      });

      if (!res.ok) {
        setStatus({ ok: false, code: res.status });
        return;
      }

      // backend returns JSON; ignore parse errors just in case
      await res.json().catch(() => ({}));

      setStatus({ ok: true });
      form.reset();
    } catch (err) {
      setStatus({ ok: false, error: err?.message || 'network error' });
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center min-vh-100"
      style={{
        backgroundImage: 'url("/background.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        padding: '30px',
      }}
    >
      <div
        className="card shadow-lg p-5 border-0 rounded-4"
        style={{ maxWidth: '600px', width: '100%', backgroundColor: 'rgba(255,255,255,0.95)' }}
      >
        <div className="text-center mb-4">
          <img src="/logo192.png" alt="CANON Logo" width="60" className="mb-2" />
          <h1 style={{ fontWeight: 700, fontSize: '1.6rem', letterSpacing: '0.5px' }}>CANON</h1>
          <p className="text-muted" style={{ fontSize: '0.9rem', marginTop: '-8px' }}>
            Customer Alert & Notification Orchestration Network
          </p>
        </div>

        <h2 className="text-center text-primary mb-2">Get in Touch</h2>
        <p className="text-muted text-center mb-4">We&apos;d love to hear from you.</p>

        <form onSubmit={handleSubmit} aria-label="contact-form" encType="multipart/form-data">
          <div className="form-floating mb-3">
            <input type="text" className="form-control" id="firstName" name="firstName" placeholder="First Name" required />
            <label htmlFor="firstName">First Name</label>
          </div>

          <div className="form-floating mb-3">
            <input type="text" className="form-control" id="lastName" name="lastName" placeholder="Last Name" required />
            <label htmlFor="lastName">Last Name</label>
          </div>

          <div className="form-floating mb-3">
            <input type="email" className="form-control" id="email" name="email" placeholder="Email" required />
            <label htmlFor="email">Email</label>
          </div>

          <div className="form-floating mb-3">
            <input type="text" className="form-control" id="subject" name="subject" placeholder="Subject" required />
            <label htmlFor="subject">Subject</label>
          </div>

          <div className="form-floating mb-3">
            <textarea className="form-control" id="message" name="message" placeholder="Message" style={{ height: '120px' }} required />
            <label htmlFor="message">Message</label>
          </div>

          <div className="mb-4">
            <label htmlFor="fileUpload" className="form-label">Upload File</label>
            <input type="file" className="form-control" id="fileUpload" name="file" accept="image/*,application/pdf" />
          </div>

          <button type="submit" className="btn btn-primary w-100 py-2">Submit</button>

          {status && (
            <div role="status" className="mt-3 text-center">
              {status.ok ? 'sent' : `error${status.code ? ` ${status.code}` : ''}`}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
