import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const { exp } = jwtDecode(token);
        const remaining = exp * 1000 - Date.now();

        if (remaining <= 0) {
          localStorage.removeItem('token');
        } else {
          setTimeout(() => {
            localStorage.removeItem('token');
            navigate('/login');
          }, remaining);
        }
      } catch (err) {
        console.error("Token decode failed:", err);
        localStorage.removeItem('token');
      }
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        username,
        password
      });
      localStorage.setItem('token', res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid username or password');
    }
  };

  return (
    <div style={styles.background}>
      <div style={styles.overlay}>
        <form onSubmit={handleSubmit} style={styles.form}>
          <h2 style={styles.heading}>College Attendance Login</h2>
          {error && <div style={styles.error}>{error}</div>}
          <label style={styles.label}>
            Username
            <input
              type="text"
              value={username}
              required
              onChange={e => setUsername(e.target.value)}
              style={styles.input}
              autoFocus
            />
          </label>
          <label style={styles.label}>
            Password
            <input
              type="password"
              value={password}
              required
              onChange={e => setPassword(e.target.value)}
              style={styles.input}
            />
          </label>
          <button type="submit" style={styles.button}>Login</button>
        </form>
      </div>
    </div>
  );
}

// Replace this with the URL to your background image
const backgroundImg = "/login-bg.jpg"; // Place your image in /public folder or use a URL

const styles = {
  background: {
    minHeight: '100vh',
    backgroundImage: `url(${backgroundImg})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  overlay: {
    width: '100%',
    maxWidth: 400,
    background: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 12,
    boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
    padding: 32,
    backdropFilter: 'blur(6px)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  heading: {
    textAlign: 'center',
    marginBottom: 16,
    color: '#05154d',
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    fontSize: 14,
    color: '#333',
  },
  input: {
    marginTop: 6,
    padding: 12,
    fontSize: 16,
    borderRadius: 6,
    border: '1px solid #bbb',
    outline: 'none',
  },
  button: {
    padding: '12px 0',
    borderRadius: 6,
    backgroundColor: '#05154d',
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    border: 'none',
    cursor: 'pointer',
  },
  error: {
    color: 'red',
    fontSize: 14,
    textAlign: 'center',
  }
};

export default LoginPage;
