// Exam.js
import "./Exam.css";

function Exam() {
  return (
    <div className="exam-page">
      {/* Results Section */}
      <section className="exam-section">
        <h2>📊 Results</h2>
        <div className="results-container">
          <div className="result-block">
            <h3>Current Results</h3>
            <p>Your Semester 1 result is available.</p>
            <button>View</button>
          </div>
          <div className="result-block">
            <h3>Past Results</h3>
            <ul>
              <li>Semester 1 (2024) - 8.4 GPA</li>
              <li>Class 12th - 92%</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Admit Card Section */}
      <section className="exam-section">
        <h2>🎫 Admit Card</h2>
        <div className="admit-card">
          <p>Your admit card for Semester 2 exams is available.</p>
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