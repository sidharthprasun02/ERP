import { useState } from "react";

function DemandLetter() {
  const [demandStatus, setDemandStatus] = useState("No Request");

  const handleDemandSubmit = (e) => {
    e.preventDefault();
    setDemandStatus("Pending");
  };

  return (
    <>
      <section className="fees-section" id="demand-letter">
        <div className="fees-container">
          <h1>Demand Letter Application</h1>
          <div className="fees-cards-row">
            <div className="fees-card">
              <h2>Application Form</h2>
              <form onSubmit={handleDemandSubmit} className="demand-form">
                <label>
                  Name
                  <input type="text" required defaultValue="Aditya Singh" />
                </label>
                <label>
                  Roll Number
                  <input type="text" required defaultValue="43" />
                </label>
                <label>
                  Purpose
                  <input
                    type="text"
                    required
                    placeholder="Bank Loan Application"
                  />
                </label>
                <button type="submit">Submit Request</button>
              </form>
              <p className={`status ${demandStatus.toLowerCase()}`}>
                Status: {demandStatus}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default DemandLetter;
