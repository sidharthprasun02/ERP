function Results() {
  return (
    <>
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
    </>
  );
}

export default Results;
