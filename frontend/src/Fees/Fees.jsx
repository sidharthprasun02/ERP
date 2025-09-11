import { useEffect } from "react";
import "./Fees.css";

import FeesDashboard from "./FeesDashboard";
import DemandLetter from "./DemandLetter";
import TransactionHistory from "./TransactionHistory";

function Fees() {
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

  return (
    <div className="fees-page">
      <FeesDashboard />
      <DemandLetter />
      <TransactionHistory />
    </div>
  );
}

export default Fees;
