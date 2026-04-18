import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Heroes from "./pages/Heroes";
import Villains from "./pages/Villains";
import HeroDetail from "./pages/HeroDetail";
import Compare from "./pages/Compare";
import Favorites from "./pages/Favorites";
import Mission from "./pages/Mission";
import Leaderboard from "./pages/Leaderboard";

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <Navbar />
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/"            element={<Home />} />
            <Route path="/heroes"      element={<Heroes />} />
            <Route path="/villains"    element={<Villains />} />
            <Route path="/hero/:id"    element={<HeroDetail />} />
            <Route path="/compare"     element={<Compare />} />
            <Route path="/favorites"   element={<Favorites />} />
            <Route path="/mission"     element={<Mission />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="*" element={
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"60vh", textAlign:"center", padding:"48px 24px" }}>
                <div style={{ fontFamily:"'Bebas Neue', cursive", fontSize:"10rem", color:"#E62429", lineHeight:1, opacity:0.3 }}>404</div>
                <div style={{ fontFamily:"'Bebas Neue', cursive", fontSize:"2rem", letterSpacing:"6px", color:"white", marginBottom:"16px" }}>PAGE NOT FOUND</div>
                <a href="/" style={{ textDecoration:"none" }}>
                  <button className="btn-primary" style={{ padding:"12px 32px" }}>Return to Home</button>
                </a>
              </div>
            } />
          </Routes>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
