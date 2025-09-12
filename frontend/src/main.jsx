import { createRoot } from "react-dom/client";
import "./index.css";

import Navbar from "./Navbar.jsx";

import Academic from "./Academic/Academic.jsx";
import Dashboard from "./Dashboard/Dashboard.jsx";
import Exam from "./Exam/Exam.jsx";
import Fees from "./Fees/Fees.jsx";
import Library from "./Library/Library.jsx";
import ExtraCurricular from "./Extra Curricular/ExtraCurricular.jsx";
import HostelTransport from "./Hostel & Transport/HostelTransport.jsx";
import Profile from "./Profile/Profile.jsx";

import NotFound from "./NotFound.jsx";

import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./ScrollToTop.jsx";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Navbar />
    <ScrollToTop />
    <Routes>
      <Route path="/" element={<Academic />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/academic" element={<Academic />} />
      <Route path="/exam" element={<Exam />} />
      <Route path="/fees" element={<Fees />} />
      <Route path="/library" element={<Library />} />
      <Route path="/extracurricular" element={<ExtraCurricular />} />
      <Route path="/hostel&transport" element={<HostelTransport />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
);
