import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

const apiBase = import.meta.env.VITE_API_BASE || "http://localhost:7071/api";

type Note = {
  id: string;
  fileUrl: string;
  course: string;
  teacher: string;
  year: number;
  avgRating: number;
  ratingsCount: number;
};

export default function Details() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [note, setNote] = useState<Note | null>(null);
  const [stars, setStars] = useState<number>(0);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Load note from localStorage
  useEffect(() => {
    const storedNotes = localStorage.getItem("notesFeed");
    if (storedNotes) {
      const notes: Note[] = JSON.parse(storedNotes);
      const found = notes.find((n) => n.id === id);
      if (found) {
        setNote(found);
        return;
      }
    }
    navigate("/feed");
  }, [id, navigate]);

  async function rateNote() {
    if (!note) return;
    if (stars < 1 || stars > 5)
      return alert("Please select a rating between 1 and 5.");
    setSubmitting(true);
    try {
      await axios.post(`${apiBase}/Notes/${note.id}/rate`, {
        stars,
        course: note.course,
      });
      alert("⭐ Rating submitted successfully!");
    } catch (err) {
      console.error("Error rating note:", err);
      alert("❌ Failed to rate note.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!note) {
    return (
      <div style={styles.loaderContainer}>
        <div style={styles.loader}></div>
      </div>
    );
  }

  return (
    <div style={styles.wrapper}>
      <button onClick={() => navigate("/feed")} style={styles.backButton}>
        ← Back to Feed
      </button>

      <div style={styles.card}>
        <h1 style={styles.title}>{note.course}</h1>
        <p style={styles.meta}>
          👨‍🏫 {note.teacher} • 📅 Year {note.year}
        </p>
        <p style={styles.ratingText}>
          ⭐ Average Rating: {note.avgRating} ({note.ratingsCount} ratings)
        </p>

        <div style={styles.starContainer}>
          {[1, 2, 3, 4, 5].map((s) => (
            <span
              key={s}
              onClick={() => setStars(s)}
              style={{
                ...styles.star,
                color: s <= stars ? "#facc15" : "#ccc",
              }}
            >
              ★
            </span>
          ))}
          <button
            onClick={rateNote}
            disabled={submitting}
            style={{
              ...styles.submitButton,
              opacity: submitting ? 0.6 : 1,
              cursor: submitting ? "default" : "pointer",
            }}
          >
            {submitting ? "Submitting..." : "Submit Rating"}
          </button>
        </div>

        <iframe
          src={note.fileUrl}
          title="PDF Viewer"
          style={styles.pdfViewer}
        ></iframe>
      </div>
    </div>
  );
}

// ---------- Inline JSX Stylesheet ----------
const styles: { [key: string]: React.CSSProperties } = {
  wrapper: {
    backgroundColor: "#f8f9fb",
    minHeight: "100vh",
    padding: "40px 20px",
    fontFamily: "'Segoe UI', Roboto, sans-serif",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  backButton: {
    alignSelf: "flex-start",
    marginLeft: "5%",
    marginBottom: "20px",
    background: "none",
    border: "none",
    color: "#4f46e5",
    fontWeight: 500,
    fontSize: "1rem",
    cursor: "pointer",
  },
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: "30px",
    maxWidth: "800px",
    width: "100%",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
  },
  title: {
    fontSize: "2rem",
    fontWeight: 700,
    color: "#111827",
    marginBottom: "8px",
  },
  meta: {
    fontSize: "1rem",
    color: "#555",
    marginBottom: "12px",
  },
  ratingText: {
    fontSize: "1rem",
    color: "#444",
    marginBottom: "20px",
  },
  starContainer: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "24px",
  },
  star: {
    fontSize: "1.8rem",
    cursor: "pointer",
    transition: "color 0.2s ease",
  },
  submitButton: {
    marginLeft: "10px",
    padding: "8px 16px",
    backgroundColor: "#4f46e5",
    border: "none",
    color: "white",
    borderRadius: "6px",
    fontWeight: 500,
  },
  pdfViewer: {
    width: "100%",
    height: "700px",
    border: "1px solid #ddd",
    borderRadius: "8px",
  },
  loaderContainer: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  loader: {
    border: "4px solid #f3f3f3",
    borderTop: "4px solid #4f46e5",
    borderRadius: "50%",
    width: "36px",
    height: "36px",
    animation: "spin 1s linear infinite",
  },
};

// Spinner animation (add this globally once in index.css)
