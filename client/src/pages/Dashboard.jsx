import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
  const [now, setNow] = useState(new Date());
  const [slots, setSlots] = useState([]);
  const [qrSlot, setQrSlot] = useState(null);
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);

    axios
      .get('http://localhost:5000/api/slots/today', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setSlots(res.data))
      .catch((err) => console.error('Failed to load slots:', err));

    return () => clearInterval(interval);
  }, [token]);

  useEffect(() => {
    // Prevent page scrolling when modal is open
    if (qrSlot && qrSlot.qr) {
      document.body.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
    }
  }, [qrSlot]);

  const isOngoing = (slot) => {
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const [sh, sm] = slot.startTime.split(':').map(Number);
    const [eh, em] = slot.endTime.split(':').map(Number);
    const slotStart = sh * 60 + sm;
    const slotEnd = eh * 60 + em;
    return nowMin >= slotStart && nowMin <= slotEnd;
  };

  const handleShowQR = async (slot) => {
    setQrSlot({ slotId: slot._id, loading: true, qr: null });

    try {
      const res = await axios.get(
        `http://localhost:5000/api/slots/${slot._id}/qr`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setQrSlot({ slotId: slot._id, loading: false, qr: res.data });
    } catch (err) {
      console.error('QR fetch failed', err);
      setQrSlot(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2 className="dashboard-title">Faculty Dashboard</h2>
        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="date-time">
        <span className="date">{now.toLocaleDateString()}</span>
        <span className="time">{now.toLocaleTimeString()}</span>
      </div>

      <h3 className="timetable-title">Today's Time Table</h3>

      <div className="table-wrapper">
        <table className="dashboard-table">
          <thead className="table-header">
            <tr>
              <th>Subject</th>
              <th>Time</th>
              <th>QR</th>
              <th>Edit</th>
            </tr>
          </thead>
          <tbody className="table-body">
            {slots.map((slot) => (
              <tr key={slot._id}>
                <td>{slot.subject}</td>
                <td>
                  {slot.startTime} – {slot.endTime}
                </td>
                <td>
                  {isOngoing(slot) && (
                    <button
                      className="qr-button"
                      onClick={() => handleShowQR(slot)}
                    >
                      Show QR
                    </button>
                  )}
                </td>
                <td>
                  <a className="edit-link" href={`/edit?slotId=${slot._id}`}>
                    Edit
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {qrSlot?.qr && (
        <div
          className="qr-modal-overlay"
          onClick={() => setQrSlot(null)}
        >
          <div
            className="qr-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={qrSlot.qr}
              alt="QR Code"
              className="qr-modal-image"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
