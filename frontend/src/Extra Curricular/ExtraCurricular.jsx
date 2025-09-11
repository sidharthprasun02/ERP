import { useEffect } from "react";
import "./ExtraCurricular.css";

function ExtraCurricular() {
  useEffect(() => {
    const sections = document.querySelectorAll(".section");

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
    <div className="extra-page">
      {/* Clubs / Committees */}
      <section className="section clubs">
        <h1>Clubs / Committees</h1>
        <p>
          Explore student-led organizations that foster leadership, innovation,
          and creativity.
        </p>
        <div className="cards">
          <div className="card">
            <h2>Coding Club</h2>
            <p>Workshops, hackathons, and coding competitions for tech lovers.</p>
          </div>
          <div className="card">
            <h2>Cultural Committee</h2>
            <p>Promotes music, dance, theatre, and festivals on campus.</p>
          </div>
          <div className="card">
            <h2>Literary Club</h2>
            <p>Debates, poetry sessions, writing contests, and open mics.</p>
          </div>
        </div>
      </section>

      {/* Sports */}
      <section className="section sports">
        <h1>Sports</h1>
        <p>Sports bring out fitness, teamwork, and competitive spirit.</p>
        <div className="cards">
          <div className="card">
            <h2>Cricket</h2>
            <p>Inter-college tournaments and annual cricket league.</p>
          </div>
          <div className="card">
            <h2>Basketball</h2>
            <p>Thrilling matches on our modern outdoor courts.</p>
          </div>
          <div className="card">
            <h2>Athletics</h2>
            <p>Track & field events to test endurance and speed.</p>
          </div>
        </div>
      </section>

      {/* Events */}
      <section className="section events">
        <h1>Events</h1>
        <p>
          A vibrant calendar of fests, workshops, and cultural activities.
        </p>
        <div className="cards">
          <div className="card">
            <h2>Tech Fest</h2>
            <p>Robotics, coding challenges, and project exhibitions.</p>
          </div>
          <div className="card">
            <h2>Cultural Fest</h2>
            <p>Music, fashion shows, theatre, and dance battles.</p>
          </div>
          <div className="card">
            <h2>Workshops</h2>
            <p>Skill-building sessions led by industry experts.</p>
          </div>
        </div>
      </section>

      {/* NCC */}
      <section className="section ncc">
        <h1>NCC</h1>
        <p>
          National Cadet Corps develops discipline, leadership, and patriotism.
        </p>
        <div className="cards">
          <div className="card">
            <h2>Drill Training</h2>
            <p>Precision, coordination, and discipline exercises.</p>
          </div>
          <div className="card">
            <h2>Adventure Camps</h2>
            <p>Trekking, obstacle courses, and survival training.</p>
          </div>
          <div className="card">
            <h2>Social Service</h2>
            <p>Blood donation, cleanliness drives, and awareness programs.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ExtraCurricular;