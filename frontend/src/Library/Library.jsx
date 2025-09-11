// Library.js
import { useState } from "react";
import "./Library.css";

function Library() {
  const [activeSection, setActiveSection] = useState("account");

  return (
    <div className="library-page">
      {/* Navigation Tabs */}
      <div className="library-tabs">
        <button
          className={activeSection === "account" ? "active" : ""}
          onClick={() => setActiveSection("account")}
        >
          📚 Library Account
        </button>
        <button
          className={activeSection === "e-library" ? "active" : ""}
          onClick={() => setActiveSection("e-library")}
        >
          🌐 E-Library
        </button>
      </div>

      {/* Sections */}
      {activeSection === "account" && (
        <section className="library-section">
          <h2>📚 Library Account</h2>
          <div className="account-details">
            <table>
              <thead>
                <tr>
                  <th>Book Title</th>
                  <th>Issue Date</th>
                  <th>Return Date</th>
                  <th>Fine</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Data Structures in C</td>
                  <td>01-Aug-2025</td>
                  <td>01-Sep-2025</td>
                  <td>₹0</td>
                </tr>
                <tr>
                  <td>Introduction to Algorithms</td>
                  <td>15-Jul-2025</td>
                  <td>15-Aug-2025</td>
                  <td>₹50</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeSection === "e-library" && (
        <section className="library-section">
          <h2>🌐 E-Library</h2>
          <div className="ebook-list">
            <div className="ebook-card">
              <h3>Operating System Concepts</h3>
              <p>Author: Abraham Silberschatz</p>
              <button>Read Online</button>
            </div>
            <div className="ebook-card">
              <h3>Database System Concepts</h3>
              <p>Author: Henry Korth</p>
              <button>Read Online</button>
            </div>
            <div className="ebook-card">
              <h3>Artificial Intelligence: A Modern Approach</h3>
              <p>Author: Stuart Russell</p>
              <button>Read Online</button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default Library;