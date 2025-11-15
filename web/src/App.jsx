import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Login from "./pages/Login";
import Feed from "./pages/Feed";
import Upload from "./pages/Upload";
import Details from "./pages/Details";

function App() {
  return (
    <Router>
      <nav style={{ padding: 10, background: "#eee" }}>
        <Link to="/" style={{ marginRight: 10 }}>Login</Link>
        <Link to="/feed" style={{ marginRight: 10 }}>Feed</Link>
        <Link to="/upload" style={{ marginRight: 10 }}>Upload</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/details/:id" element={<Details />} />
      </Routes>
    </Router>
  );
}

export default App;