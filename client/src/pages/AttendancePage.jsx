import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

function AttendancePage() {
  const [searchParams] = useSearchParams();
  const slotId = searchParams.get("slotId");
  const token = searchParams.get("token");

  const [rollNumber, setRollNumber] = useState("");
  const [feedback, setFeedback] = useState("");
  const [statusType, setStatusType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // ❌ Prevent refresh-based resubmission
  useEffect(() => {
    if (localStorage.getItem(`marked-${slotId}`) === "true") {
      setFeedback("✅ Attendance already submitted.");
      setStatusType("success");
      setSubmitted(true);
    }
  }, [slotId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback("");
    setIsSubmitting(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        try {
          const res = await axios.post("http://localhost:5000/api/attendance/scan", {
            token,
            rollNumber: rollNumber.trim(),
            latitude,
            longitude,
          });

          setFeedback(res.data.message);
          setStatusType("success");
          setSubmitted(true);

          // ✅ Save that this slot has been submitted / marked
          localStorage.setItem(`marked-${slotId}`, "true");
        } catch (err) {
          const msg = err.response?.data?.message || "❌ Unknown error";
          setFeedback(msg);
          setStatusType("error");
        } finally {
          setIsSubmitting(false);
        }
      },
      (err) => {
        setFeedback("❌ Location permission denied. Required to mark attendance.");
        setStatusType("error");
        setIsSubmitting(false);
      }
    );
  };

  const getColor = () => {
    switch (statusType) {
      case "success":
        return "#28a745";
      case "error":
        return "#dc3545";
      default:
        return "#343a40";
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>📍 Geo Attendance</h2>

        {!slotId && <p style={styles.error}>❌ Invalid QR — Slot ID Missing</p>}

        {slotId && !submitted && (
          <form onSubmit={handleSubmit} style={styles.form}>
            <label htmlFor="rollInput" style={styles.label}>
              Roll Number
            </label>
            <input
              id="rollInput"
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              required
              placeholder="Eg: t101"
              style={styles.input}
            />
            <button
              type="submit"
              style={styles.button}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "✅ Submit Attendance"}
            </button>
          </form>
        )}

        {feedback && (
          <p style={{ ...styles.feedback, color: getColor() }}>{feedback}</p>
        )}

        {submitted && (
          <div style={{ marginTop: 20 }}>
            <p style={{ color: "#6c757d", fontSize: 14 }}>You may close this tab.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ✅ Styles
const styles = {
  container: {
    minHeight: "100vh",
    background: "#f0f2f5ff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  card: {
    background: "#ffffff",
    padding: "32px 24px",
    borderRadius: "10px",
    boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
    width: "100%",
    maxWidth: 400,
    boxSizing: "border-box",
    textAlign: "center",
  },
  title: {
    marginBottom: 24,
    fontSize: 22,
    color: "#002855",
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 8,
    color: "#7d02e8ff", // Purple
    textAlign: "left",
    display: "block",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    marginTop: 8,
  },
  input: {
    padding: 12,
    fontSize: 16,
    borderRadius: 6,
    border: "1px solid #a904dc", // Purple border
    backgroundColor: "#ffffff",  // White background
    color: "#000000",            // Black text
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  },
  button: {
    padding: 12,
    fontSize: 16,
    backgroundColor: "#a904dcff",
    color: "white",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    transition: "background-color 0.2s ease-in-out",
  },
  feedback: {
    marginTop: 20,
    fontWeight: "bold",
    fontSize: 16,
  },
  error: {
    color: "#dc3545",
    fontSize: 16,
    marginTop: 20,
  },
};

export default AttendancePage;
