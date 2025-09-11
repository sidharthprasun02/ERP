import { useState } from "react";

function TransactionHistory() {
  const [history] = useState([
    { date: "01-Jan-2025", amount: 50000, mode: "Online", receipt: "#123" },
    { date: "15-Mar-2025", amount: 25000, mode: "UPI", receipt: "#124" },
    {
      date: "01-Jun-2025",
      amount: 25000,
      mode: "Net Banking",
      receipt: "#125",
    },
  ]);

  return (
    <>
      <section className="fees-section" id="transaction-history">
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
    </>
  );
}

export default TransactionHistory;
