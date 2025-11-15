import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Define the API base (local or production)
const apiBase = import.meta.env.VITE_API_BASE || "http://localhost:7071/api";

export default function Upload() {
  const navigate = useNavigate();

  const [file, setFile] = useState<File | null>(null);
  const [course, setCourse] = useState<string>("");
  const [teacher, setTeacher] = useState<string>("");
  const [year, setYear] = useState<string>("");
  const [uploading, setUploading] = useState<boolean>(false);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !course || !teacher || !year) {
      alert("Please fill in all fields and select a PDF file.");
      return;
    }

    setUploading(true);

    try {
      // 1️⃣ Request SAS upload URL from backend
      const sasRes = await axios.post(`${apiBase}/GetUploadSas`, {
        fileName: file.name,
        contentType: file.type,
      });
      const { uploadUrl, blobUrl } = sasRes.data;

      // 2️⃣ Upload PDF directly to Azure Blob Storage
      await axios.put(uploadUrl, file, {
        headers: {
          "x-ms-blob-type": "BlockBlob",
          "Content-Type": file.type,
        },
      });

      // 3️⃣ Save metadata in Cosmos DB
      await axios.post(`${apiBase}/Notes`, {
        fileUrl: blobUrl,
        course,
        teacher,
        year: Number(year),
      });

      alert("✅ Note uploaded successfully!");
      navigate("/feed"); // Redirect to feed after upload
    } catch (err) {
      console.error("Upload failed:", err);
      alert("❌ Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div style={{ padding: 40 }}>
      <h1>Upload Note</h1>
      <form
        onSubmit={handleUpload}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          width: 300,
        }}
      >
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <select
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          required
        >
          <option value="">Select Course</option>
          <option value="Mathematics I">Mathematics I</option>
          <option value="Computer Science Basics">
            Computer Science Basics
          </option>
        </select>

        <input
          type="text"
          placeholder="Teacher"
          value={teacher}
          onChange={(e) => setTeacher(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Year"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          required
        />

        <button type="submit" disabled={uploading}>
          {uploading ? "Uploading..." : "Upload Note"}
        </button>
      </form>
    </div>
  );
}
