import Navbar from "./Navbar.jsx";

import Academic from "./Academic/Academic.jsx";
import Dashboard from "./Dashboard/Dashboard.jsx";
import Exam from "./Exam/Exam.jsx";
import Fees from "./Fees/Fees.jsx";
import Library from "./Library/Library.jsx";
import ExtraCurricular from "./Extra Curricular/ExtraCurricular.jsx";
import HostelTransport from "./Hostel & Transport/HostelTransport.jsx";
import Profile from "./Profile/Profile.jsx";
import Login from "./Login/Login.jsx";
import Signup from "./Signup/Signup.jsx";

import NotFound from "./NotFound.jsx";
import ScrollToTop from "./ScrollToTop.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useLocation } from "react-router-dom";

import { AuthProvider } from "./Context/AuthContext.jsx";

function AppWrapper() {
  const location = useLocation();
  const hideNavbar = ["/login", "/signup"].includes(location.pathname);

  return (
    <>
      {!hideNavbar && <Navbar />}
      <ScrollToTop />

      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Academic />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/academic"
          element={
            <ProtectedRoute>
              <Academic />
            </ProtectedRoute>
          }
        />
        <Route
          path="/exam"
          element={
            <ProtectedRoute>
              <Exam />
            </ProtectedRoute>
          }
        />
        <Route
          path="/fees"
          element={
            <ProtectedRoute>
              <Fees />
            </ProtectedRoute>
          }
        />
        <Route
          path="/library"
          element={
            <ProtectedRoute>
              <Library />
            </ProtectedRoute>
          }
        />
        <Route
          path="/extracurricular"
          element={
            <ProtectedRoute>
              <ExtraCurricular />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hostel&transport"
          element={
            <ProtectedRoute>
              <HostelTransport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppWrapper />
      </AuthProvider>
    </BrowserRouter>
  );
}
