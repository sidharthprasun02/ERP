import { useEffect, useState } from "react";
import "./Fees.css";

function Fees() {
  const [demandStatus, setDemandStatus] = useState("No Request");
  const [history] = useState([
    { date: "01-Jan-2025", amount: 50000, mode: "Online", receipt: "#123" },
    { date: "15-Mar-2025", amount: 25000, mode: "UPI", receipt: "#124" },
    { date: "01-Jun-2025", amount: 25000, mode: "Net Banking", receipt: "#125" },
  ]);

  useEffect(() => {
    const sections = document.querySelectorAll(".fees-section");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.2 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleDemandSubmit = (e) => {
    e.preventDefault();
    setDemandStatus("Pending");
  };

  // Mock download function
  const handleDownload = (receiptId) => {
    alert(`Downloading receipt ${receiptId}...`);
    // Here you can trigger actual file download logic
  };

  return (
    <div className="fees-page">
      {/* Section 1 - Fee Dashboard */}
      <section className="fees-section dashboard">
        <div className="fees-container">
          <h1>💳 Fee Dashboard</h1>
          <div className="fees-cards-row">
            <div className="fees-card highlight-card">
              <h2>Current Status</h2>
              <table>
                <tbody>
                  <tr><td><strong>Total Fee</strong></td><td>₹1,50,000</td></tr>
                  <tr><td><strong>Paid</strong></td><td>₹1,00,000</td></tr>
                  <tr><td><strong>Remaining</strong></td><td className="highlight">₹50,000</td></tr>
                </tbody>
              </table>
            </div>
            <div className="fees-card">
              <h2>Fee Breakdown</h2>
              <ul>
                <li>Tuition Fee: ₹1,20,000</li>
                <li>Hostel Fee: ₹20,000</li>
                <li>Examination Fee: ₹10,000</li>
              </ul>
              <button>Proceed to Payment</button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 - Demand Letter */}
      <section className="fees-section demand">
        <div className="fees-container">
          <h1>📄 Demand Letter Application</h1>
          <div className="fees-card wide">
  <h2>Generate Demand Letter</h2>
  <form className="demand-form" onSubmit={handleDemandSubmit}>
    <label>
      Name
      <input type="text" value="Aditya Singh" readOnly />
    </label>

    <label>
      Roll Number
      <input type="text" value="43" readOnly />
    </label>

    <label>
      Semester
      <select required>
        <option value="">-- Select Semester --</option>
        <option value="1">1st Semester</option>
        <option value="2">2nd Semester</option>
        <option value="3">3rd Semester</option>
        <option value="4">4th Semester</option>
        <option value="5">5th Semester</option>
        <option value="6">6th Semester</option>
        <option value="7">7th Semester</option>
        <option value="8">8th Semester</option>
      </select>
    </label>

    <label>
      Type of Demand Letter
      <select required>
        <option value="">-- Select Type --</option>
        <option value="fee-receipt">Fee Receipt</option>
        <option value="hostel-fee">Hostel Fee</option>
        <option value="transport-fee">Transport Fee</option>
        <option value="other">Other</option>
      </select>
    </label>

    <button type="submit">Submit Request</button>
  </form>
  <p className={`status ${demandStatus.toLowerCase()}`}>
    Status: {demandStatus}
  </p>
</div>
        </div>
      </section>

      {/* Section 3 - Transaction History */}
      <section className="fees-section history">
        <div className="fees-container">
          <h1>📑 Transaction History</h1>
          <div className="fees-card wide">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Mode</th>
                  <th>Receipt</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item, index) => (
                  <tr key={index}>
                    <td>{item.date}</td>
                    <td>₹{item.amount}</td>
                    <td>{item.mode}</td>
                    <td>{item.receipt}</td>
                    <td>
                      <button
                        className="download-btn"
                        onClick={() => handleDownload(item.receipt)}
                      >
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Fees;