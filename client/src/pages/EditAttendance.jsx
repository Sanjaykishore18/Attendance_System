// EditAttendance.jsx
import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./EditAttendance.css"; // Import the external CSS

function EditAttendance() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const slotId = searchParams.get("slotId");
  console.log("Slot ID:", slotId); // ✅ Add this
  const token = localStorage.getItem("token");
  console.log("🛡 token:", token);

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slotInfo, setSlotInfo] = useState(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");

        const slotRes = await axios.get(`http://localhost:5000/api/slots/${slotId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSlotInfo(slotRes.data);

        const res = await axios.get(`http://localhost:5000/api/attendance/slot/${slotId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setStudents(res.data);
      } catch (err) {
        console.error("Error loading attendance", err);
        setFeedback("⚠️ Failed to load attendance data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slotId]);

  const handleChange = (index, status) => {
    const updated = [...students];
    updated[index].status = status;
    setStudents(updated);
  };

  const handleSubmit = async () => {
    try {
      setFeedback("");
      const token = localStorage.getItem("token");

      const res = await axios.post(
        "http://localhost:5000/api/attendance/update-all",
        { slotId, attendanceList: students },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setFeedback(res.data.message || "✅ Attendance updated successfully");
    } catch (err) {
      console.error(err);
      setFeedback("❌ Failed to update attendance");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <div className="header">
        <h2>Edit Attendance</h2>
        <button onClick={handleLogout} className="logoutButton">Logout</button>
      </div>

      {slotInfo && (
        <h4 className="subHeader">
          {slotInfo.subject} | {slotInfo.startTime} - {slotInfo.endTime}
        </h4>
      )}

      <table className="table">
        <thead className="thead">
          <tr>
            <th className="th">Roll Number</th>
            <th className="th">Status</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s, index) => (
            <tr key={s.rollNumber} className="tr">
              <td className="td">{s.rollNumber}</td>
              <td className="td">
                <label className="label">
                  <input
                    type="radio"
                    value="Present"
                    checked={s.status === "Present"}
                    onChange={() => handleChange(index, "Present")}
                  />
                  Present
                </label>
                <label className="label" style={{ marginLeft: 16 }}>
                  <input
                    type="radio"
                    value="Absent"
                    checked={s.status === "Absent"}
                    onChange={() => handleChange(index, "Absent")}
                  />
                  Absent
                </label>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={handleSubmit} className="submitButton">
        Submit Attendance
      </button>

      {feedback && <p className="feedback">{feedback}</p>}
    </div>
  );
}

export default EditAttendance;
