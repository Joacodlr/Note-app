import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// ⚙️ Azure-style user endpoint (mocked for now)
const ME_ENDPOINT = "/.auth/me";

export default function Login() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");

  // 🧠 Try to get Azure user info (or skip if not connected)
  useEffect(() => {
    async function checkUser() {
      try {
        const res = await fetch(ME_ENDPOINT);
        if (res.ok) {
          const data = await res.json();
          if (data && data.clientPrincipal) {
            setUser(data.clientPrincipal);
            navigate("/feed");
          }
        }
      } catch (e) {
        console.log("Azure login not active, using local mode");
      }
    }
    checkUser();
  }, [navigate]);

  // 🔐 Local mock login (for development)
  function handleLocalLogin(e: any) {
    e.preventDefault();
    if (!name.trim()) return alert("Please enter your name");
    localStorage.setItem("user", JSON.stringify({ name }));
    navigate("/feed");
  }

  // 🔗 Redirect to Azure login (ready for when deployed)
  function handleAzureLogin() {
    window.location.href = "/.auth/login/github"; // or /microsoft later
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        background: "#f9f9f9",
      }}
    >
      <h1>Welcome to Uni Notes 📚</h1>

      {/* If running without Azure (local mock login) */}
      {!user && (
        <form
          onSubmit={handleLocalLogin}
          style={{
            marginTop: 20,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            width: 250,
          }}
        >
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              padding: "8px 10px",
              borderRadius: 6,
              border: "1px solid #ccc",
            }}
          />
          <button
            type="submit"
            style={{
              padding: "8px 10px",
              borderRadius: 6,
              border: "none",
              backgroundColor: "#0078d4",
              color: "white",
              cursor: "pointer",
            }}
          >
            Continue (Local Mode)
          </button>
          <button
            type="button"
            onClick={handleAzureLogin}
            style={{
              padding: "8px 10px",
              borderRadius: 6,
              border: "1px solid #0078d4",
              background: "white",
              color: "#0078d4",
              cursor: "pointer",
            }}
          >
            Sign in with Azure (Ready)
          </button>
        </form>
      )}
    </div>
  );
}
