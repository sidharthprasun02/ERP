// Exam.js
import { useState } from "react";
import "./Exam.css";

function Exam() {
  // Dummy results data
  const [results] = useState([
    { semester: "Semester 1 (2024)", gpa: "8.4", file: "/results/sem1.pdf" },
    { semester: "Semester 2 (2025)", gpa: "8.7", file: "/results/sem2.pdf" },
    { semester: "Semester 3 (2025)", gpa: "8.9", file: "/results/sem3.pdf" },
  ]);

  // Dummy credits data
  const [credits] = useState({
    earned: 68,
    required: 160,
  });

  const remaining = credits.required - credits.earned;
  const percentComplete = Math.round((credits.earned / credits.required) * 100);

  return (
    <div className="exam-page">
      {/* Results Section */}
      <section className="exam-section">
        <h2>📊 Semester Results</h2>

        {/* Current Result */}
        <div className="current-result">
          <h3>Semester 4 (2026)</h3>
          <p>
            <strong>GPA:</strong> 9.1
          </p>
          <button className="download-btn">⬇ Download Current Result</button>
        </div>

        {/* Past Results */}
        <div className="past-results">
          <h3>Past Results</h3>
          <ul className="results-list">
            {results.map((res, index) => (
              <li key={index} className="result-item">
                <span>
                  {res.semester} — GPA: {res.gpa}
                </span>
                <a href={res.file} download className="small-download">
                  ⬇
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Credits Section */}
      <section className="exam-section">
        <h2>🎓 Credit Progress</h2>
        <div className="credits-container">
          <div className="credit-stats">
            <p>
              <strong>Credits Earned:</strong> {credits.earned}
            </p>
            <p>
              <strong>Credits Required:</strong> {credits.required}
            </p>
            <p>
              <strong>Credits Remaining:</strong> {remaining}
            </p>
          </div>
          <div className="progress-ring">
            <svg className="ring" width="120" height="120">
              <circle
                className="ring-bg"
                cx="60"
                cy="60"
                r="50"
                strokeWidth="12"
              />
              <circle
                className="ring-progress"
                cx="60"
                cy="60"
                r="50"
                strokeWidth="12"
                strokeDasharray={2 * Math.PI * 50}
                strokeDashoffset={
                  2 * Math.PI * 50 * (1 - percentComplete / 100)
                }
              />
            </svg>
            <span className="progress-label">{percentComplete}%</span>
          </div>
        </div>
      </section>

      {/* Admit Card Section */}
      <section className="exam-section">
        <h2>🎫 Admit Card</h2>
        <div className="admit-card">
          <p>Your admit card for Semester 4 exams is available.</p>
          <button>Download Admit Card</button>
        </div>
      </section>

      {/* Exam Apply Section */}
      <section className="exam-section">
        <h2>📝 Exam Apply</h2>
        <div className="exam-apply">
          <p>Apply for upcoming examinations:</p>
          <div className="apply-buttons">
            <button>Regular Exam Apply</button>
            <button>Back Exam Apply</button>
            <button>Makeup Exam Apply</button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Exam;