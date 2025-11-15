import axios from "axios";

// ✅ Base URL — local for development, replaced by Azure URL in production
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:7071/api",
});

// 🧠 Define the Note type (used across the app)
export type Note = {
  id: string;
  fileUrl: string;
  course: string;
  teacher: string;
  year: number;
  avgRating: number;
  ratingsCount: number;
  uploadDate?: string;
};

// 🧩 Get all notes (or filter by course)
export const getNotes = async (course?: string): Promise<Note[]> => {
  const res = await api.get<Note[]>("/Notes", {
    params: course ? { course } : {},
  });
  return res.data;
};

export default api;
