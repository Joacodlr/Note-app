import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getNotes, Note } from "../api";

export default function Feed() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) navigate("/");
  }, [navigate]);

  useEffect(() => {
    async function fetchNotes() {
      try {
        const data = await getNotes(courseFilter === "all" ? "" : courseFilter);
        setNotes(data);
        localStorage.setItem("notesFeed", JSON.stringify(data));
      } catch {
        setNotes([
          {
            id: "1",
            fileUrl: "https://example.com/note1.pdf",
            course: "Mathematics I",
            teacher: "Dr. Smith",
            year: 2,
            avgRating: 4.2,
            ratingsCount: 10,
          },
          {
            id: "2",
            fileUrl: "https://example.com/note2.pdf",
            course: "Computer Science Basics",
            teacher: "Prof. Ada",
            year: 1,
            avgRating: 3.9,
            ratingsCount: 5,
          },
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchNotes();
  }, [courseFilter]);

  return (
    <div style={styles.container}>
      <header style={styles.hero}>
        <h1 style={styles.heroTitle}>Share Knowledge, Excel Together</h1>
        <p style={styles.heroSubtitle}>
          Access study notes from fellow students. Upload yours and help others
          succeed.
        </p>
      </header>

      <div style={styles.content}>
        <div style={styles.filterBar}>
          <h2 style={styles.sectionTitle}>Browse Notes</h2>
          <select
            style={styles.select}
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="Mathematics I">Mathematics I</option>
            <option value="Computer Science Basics">
              Computer Science Basics
            </option>
          </select>
        </div>

        {loading ? (
          <p>Loading notes...</p>
        ) : (
          <div style={styles.grid}>
            {notes.map((note) => (
              <div key={note.id} style={styles.card}>
                <div style={styles.preview}>PDF Preview</div>
                <h3>{note.course}</h3>
                <p>👨‍🏫 {note.teacher}</p>
                <p>📅 Year {note.year}</p>
                <p>
                  ⭐ {note.avgRating} ({note.ratingsCount})
                </p>
                <Link to={`/details/${note.id}`} style={styles.link}>
                  View details →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Inline JSX stylesheet ----------
const styles: { [key: string]: React.CSSProperties } = {
  container: {
    backgroundColor: "#f8f9fb",
    minHeight: "100vh",
    fontFamily: "'Segoe UI', Roboto, sans-serif",
  },
  hero: {
    background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
    color: "#fff",
    textAlign: "center",
    padding: "60px 20px",
  },
  heroTitle: {
    fontSize: "2.5rem",
    fontWeight: 700,
    marginBottom: "12px",
  },
  heroSubtitle: {
    fontSize: "1.1rem",
    opacity: 0.9,
    maxWidth: "600px",
    margin: "0 auto",
  },
  content: {
    maxWidth: "1200px",
    margin: "40px auto",
    padding: "0 20px",
  },
  filterBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
  },
  sectionTitle: {
    fontSize: "1.4rem",
    fontWeight: 600,
    color: "#222",
  },
  select: {
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ccc",
    fontSize: "1rem",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "#fff",
    borderRadius: 12,
    padding: "16px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    transition: "0.2s ease",
  },
  preview: {
    background: "#f3f4f6",
    borderRadius: 8,
    height: "120px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "#666",
    marginBottom: "12px",
  },
  link: {
    marginTop: "8px",
    color: "#6366f1",
    textDecoration: "none",
    fontWeight: 500,
  },
};
