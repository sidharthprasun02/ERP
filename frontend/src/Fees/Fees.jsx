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

  return (
    <div className="fees-page">
      {/* Section 1 - Fee Dashboard */}
      <section className="fees-section">
        <div className="fees-container">
          <h1>Fee Dashboard</h1>
          <div className="fees-cards-row">
            <div className="fees-card">
              <h2>Current Status</h2>
              <table>
                <tbody>
                  <tr>
                    <td><strong>Total Fee</strong></td>
                    <td>₹1,50,000</td>
                  </tr>
                  <tr>
                    <td><strong>Paid</strong></td>
                    <td>₹1,00,000</td>
                  </tr>
                  <tr>
                    <td><strong>Remaining</strong></td>
                    <td className="highlight">₹50,000</td>
                  </tr>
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
      <section className="fees-section">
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
                  <input type="text" required placeholder="Bank Loan Application" />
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

      {/* Section 3 - Transaction History */}
      <section className="fees-section">
        <div className="fees-container">
          <h1>Transaction History</h1>
          <div className="fees-cards-row">
            <div className="fees-card">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Mode</th>
                    <th>Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item, index) => (
                    <tr key={index}>
                      <td>{item.date}</td>
                      <td>₹{item.amount}</td>
                      <td>{item.mode}</td>
                      <td>{item.receipt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button>Download All Receipts</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Fees;