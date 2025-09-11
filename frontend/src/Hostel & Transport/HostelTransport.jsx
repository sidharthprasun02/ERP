import { useEffect, useState } from "react";
import "./HostelTransport.css";

function HostelTransport() {
  const [leaveData, setLeaveData] = useState({
    name: "",
    roll: "",
    reason: "",
    fromDate: "",
    toDate: "",
  });
  const [leaveStatus, setLeaveStatus] = useState("No Application");

  const [routeData, setRouteData] = useState({
    name: "",
    roll: "",
    currentRoute: "ISBT → Clock Tower → University",
    newRoute: "",
    reason: "",
  });
  const [routeStatus, setRouteStatus] = useState("No Request");

  useEffect(() => {
    const sections = document.querySelectorAll(".ht-section");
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

  // Hostel Leave
  const handleLeaveChange = (e) => {
    setLeaveData({ ...leaveData, [e.target.name]: e.target.value });
  };

  const handleLeaveSubmit = (e) => {
    e.preventDefault();
    setLeaveStatus("Pending");
    alert(
      `Leave Applied!\nName: ${leaveData.name}\nRoll: ${leaveData.roll}\nReason: ${leaveData.reason}\nFrom: ${leaveData.fromDate}\nTo: ${leaveData.toDate}`
    );
    setLeaveData({ name: "", roll: "", reason: "", fromDate: "", toDate: "" });
  };

  // Transport Route Change
  const handleRouteChange = (e) => {
    setRouteData({ ...routeData, [e.target.name]: e.target.value });
  };

  const handleRouteSubmit = (e) => {
    e.preventDefault();
    setRouteStatus("Pending");
    alert(
      `Route Change Requested!\nName: ${routeData.name}\nRoll: ${routeData.roll}\nCurrent Route: ${routeData.currentRoute}\nRequested Route: ${routeData.newRoute}\nReason: ${routeData.reason}`
    );
    setRouteData({
      name: "",
      roll: "",
      currentRoute: "ISBT → Clock Tower → University",
      newRoute: "",
      reason: "",
    });
  };

  return (
    <div className="ht-page">
      {/* Hostel Section */}
      <section className="ht-section hostel">
        <div className="ht-container">
          <h1>Hostel Details</h1>
          <div className="ht-cards-row">
            <div className="ht-card">
              <h2>Student Information</h2>
              <ul>
                <li><strong>Name:</strong> Aditya Singh</li>
                <li><strong>Roll No:</strong> 43</li>
                <li><strong>Block:</strong> C</li>
                <li><strong>Room No:</strong> 106</li>
                <li><strong>Hostel Warden:</strong> Mr. Sharma</li>
                <li><strong>Contact:</strong> +91 98765 43210</li>
              </ul>
              <p className={`status ${leaveStatus.toLowerCase().replace(" ", "-")}`}>
                Leave Status: {leaveStatus}
              </p>
            </div>

            <div className="ht-card">
              <h2>Apply for Leave</h2>
              <form onSubmit={handleLeaveSubmit} className="leave-form">
                <label>
                  Name
                  <input
                    type="text"
                    name="name"
                    value={leaveData.name}
                    onChange={handleLeaveChange}
                    required
                  />
                </label>
                <label>
                  Roll Number
                  <input
                    type="text"
                    name="roll"
                    value={leaveData.roll}
                    onChange={handleLeaveChange}
                    required
                  />
                </label>
                <label>
                  Reason
                  <textarea
                    name="reason"
                    value={leaveData.reason}
                    onChange={handleLeaveChange}
                    required
                  />
                </label>
                <div className="date-fields">
                  <label>
                    From
                    <input
                      type="date"
                      name="fromDate"
                      value={leaveData.fromDate}
                      onChange={handleLeaveChange}
                      required
                    />
                  </label>
                  <label>
                    To
                    <input
                      type="date"
                      name="toDate"
                      value={leaveData.toDate}
                      onChange={handleLeaveChange}
                      required
                    />
                  </label>
                </div>
                <button type="submit">Submit Application</button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Transport Section */}
      <section className="ht-section transport">
        <div className="ht-container">
          <h1>Transport Details</h1>
          <div className="ht-cards-row">
            <div className="ht-card">
              <h2>Bus Allocation</h2>
              <ul>
                <li><strong>Name:</strong> Aditya Singh</li>
                <li><strong>Roll No:</strong> 43</li>
                <li><strong>Bus No:</strong> 12</li>
                <li><strong>Route:</strong> ISBT → Clock Tower → University</li>
                <li><strong>Driver:</strong> Mr. Rajesh</li>
                <li><strong>Driver Contact:</strong> +91 91234 56789</li>
                <li><strong>Conductor Contact:</strong> +91 98765 12345</li>
              </ul>
              <p className={`status ${routeStatus.toLowerCase().replace(" ", "-")}`}>
                Route Change Status: {routeStatus}
              </p>
            </div>

            <div className="ht-card">
              <h2>Apply for Route Change</h2>
              <form onSubmit={handleRouteSubmit} className="route-form">
                <label>
                  Name
                  <input
                    type="text"
                    name="name"
                    value={routeData.name}
                    onChange={handleRouteChange}
                    required
                  />
                </label>
                <label>
                  Roll Number
                  <input
                    type="text"
                    name="roll"
                    value={routeData.roll}
                    onChange={handleRouteChange}
                    required
                  />
                </label>
                <label>
                  Current Route
                  <input
                    type="text"
                    name="currentRoute"
                    value={routeData.currentRoute}
                    readOnly
                  />
                </label>
                <label>
                  Requested New Route
                  <input
                    type="text"
                    name="newRoute"
                    value={routeData.newRoute}
                    onChange={handleRouteChange}
                    required
                  />
                </label>
                <label>
                  Reason
                  <textarea
                    name="reason"
                    value={routeData.reason}
                    onChange={handleRouteChange}
                    required
                  />
                </label>
                <button type="submit">Submit Request</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HostelTransport;