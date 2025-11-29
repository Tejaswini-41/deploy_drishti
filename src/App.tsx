import { Route, Routes } from "react-router-dom";
import Home from "./components/Home";
import Navbar from "./components/Navbar";
import About from "./components/About";
import Footer from "./components/Footer";
import Contact from "./components/Contact";
import AnalyzeArea from "./components/analyze-area/AnalyzeArea";
import AnalyzeAreaResult from "./components/analyze-area/AnalyzeAreaResult";
import ChatbotWidget from "./components/ChatbotWidget";
import CommunityPage from "./components/community/CommunityPage";
import AddCommunityPostPage from "./components/community/AddCommunityPostPage";
import AnalyzeAreaTraffic from "./components/analyze-area-traffic/AnalyzeAreaTraffic";
import AnalyzeAreaTrafficResult from "./components/analyze-area-traffic/AnalyzeAreaTrafficResult";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/analyze-area" element={<AnalyzeArea />} />
        <Route path="/analyze-area/result" element={<AnalyzeAreaResult />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/community/add-post" element={<AddCommunityPostPage />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/analyze-area-traffic" element={<AnalyzeAreaTraffic />} />
        <Route path="/analyze-area-traffic/result" element={<AnalyzeAreaTrafficResult />} />
      </Routes>
      <ChatbotWidget />
      <Footer />
    </>
  );
}

export default App;
