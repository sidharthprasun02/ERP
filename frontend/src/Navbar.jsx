import "./Navbar.css";
import { HashLink } from "react-router-hash-link";

import { Link } from "react-router-dom";
import { useState, useRef } from "react";

function Navbar() {
  const [open, setOpen] = useState(null);

  const timeoutRef = useRef(null);

  const handleMouseEnter = (menu) => {
    clearTimeout(timeoutRef.current);
    setOpen(menu);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setOpen(null), 200);
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg border-bottom bg-white sticky-top">
        <div className="container py-3 px-5">
          <Link className="navbar-brand" to="/">
            CampusOS
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarSupportedContent"
            aria-controls="navbarSupportedContent"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarSupportedContent">
            <form className="d-flex ms-auto" role="search">
              <ul className="navbar-nav mb-2 gap-4 mb-lg-0 fs-5">
                <li
                  className="nav-item"
                  onMouseEnter={() => {
                    handleMouseEnter("academic");
                  }}
                  onMouseLeave={handleMouseLeave}
                >
                  <Link className="nav-link active" to="/academic">
                    Academic
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className="nav-link active"
                    onMouseEnter={() => setOpen("fees")}
                    onMouseLeave={() => setOpen(null)}
                    to="/fees"
                  >
                    Fees
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className="nav-link active"
                    onMouseEnter={() => setOpen("library")}
                    onMouseLeave={() => setOpen(null)}
                    to="/library"
                  >
                    Library
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className="nav-link active"
                    onMouseEnter={() => setOpen("exam")}
                    onMouseLeave={() => setOpen(null)}
                    to="/exam"
                  >
                    Exam
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className="nav-link active"
                    onMouseEnter={() => setOpen("extra-curricular")}
                    onMouseLeave={() => setOpen(null)}
                    to="/extra-curricular"
                  >
                    Extra Curricular
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className="nav-link active"
                    onMouseEnter={() => setOpen("hostel-transport")}
                    onMouseLeave={() => setOpen(null)}
                    to="/hostel-and-transport"
                  >
                    Hostel & Transport
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className="nav-link active"
                    onMouseEnter={() => setOpen("more")}
                    onMouseLeave={() => setOpen(null)}
                    to="/more"
                  >
                    More
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className="nav-link active"
                    aria-current="page"
                    to="/profile"
                  >
                    <i class="fa-solid fa-user"></i>
                  </Link>
                </li>
              </ul>
            </form>
          </div>
        </div>
      </nav>
      {open === "academic" && (
        <ul
          className="dropdowns"
          onMouseEnter={() => setOpen("academic")}
          onMouseLeave={() => setOpen(null)}
        >
          <li>
            <HashLink smooth to="#assignment">
              Assignment
            </HashLink>
          </li>
          <li>
            <HashLink smooth to="#syllabus">
              Syllabus
            </HashLink>
          </li>
          <li>
            <HashLink smooth to="#study-material">
              Study Material
            </HashLink>
          </li>
          <li>
            <HashLink smooth to="#attendance">
              Attendance
            </HashLink>
          </li>
          <li>
            <HashLink smooth to="#time-table">
              Time Table
            </HashLink>
          </li>
          <li>
            <HashLink smooth to="#pyqs">
              Previous Year Papers
            </HashLink>
          </li>
        </ul>
      )}
      <div
        onMouseEnter={() => setOpen("academic")}
        onMouseLeave={() => setOpen(null)}
      ></div>
      <div>
        {open === "fees" && (
          <ul className="dropdowns">
            <li>
              <HashLink smooth to="#fee-submission">
                Fees Submission
              </HashLink>
            </li>
            <li>
              <HashLink smooth to="#demand-letter">
                Demand letter
              </HashLink>
            </li>
            <li>
              <HashLink smooth to="#transaction-history">
                Transaction History
              </HashLink>
            </li>
            <li>
              <HashLink smooth to="#fee-receipt">
                Fees Receipt
              </HashLink>
            </li>
          </ul>
        )}
      </div>
      <div>
        {open === "library" && (
          <ul className="dropdowns">
            <li>
              <HashLink smooth to="/#about">
                Library Account
              </HashLink>
            </li>
            <li>
              <HashLink smooth to="/#about">
                E Library
              </HashLink>
            </li>
            <li>
              <HashLink smooth to="/#about">
                OPAC
              </HashLink>
            </li>
          </ul>
        )}
      </div>
      <div>
        {open === "exam" && (
          <ul className="dropdowns">
            <li>
              <HashLink smooth to="/#about">
                Admit Card
              </HashLink>
            </li>
            <li>
              <HashLink smooth to="/#about">
                Back Exam Apply
              </HashLink>
            </li>
            <li>
              <HashLink smooth to="/#about">
                Results
              </HashLink>
            </li>
          </ul>
        )}
      </div>
      <div>
        {open === "extra-curricular" && (
          <ul className="dropdowns">
            <li>
              <HashLink smooth to="#ec-clubs">
                Clubs
              </HashLink>
            </li>
            <li>
              <HashLink smooth to="#ec-events">
                Events
              </HashLink>
            </li>
            <li>
              <HashLink smooth to="#ec-ncc">
                NCC
              </HashLink>
            </li>
          </ul>
        )}
      </div>
      <div>
        {open === "hostel-transport" && (
          <ul className="dropdowns">
            <li>
              <HashLink smooth to="#hostel">
                Hostel Details (If Applicable)
              </HashLink>
            </li>
            <li>
              <HashLink smooth to="#transport">
                Transport Details (If Applicable)
              </HashLink>
            </li>
          </ul>
        )}
      </div>
      <div>
        {open === "more" && (
          <ul className="dropdowns">
            <li>
              <Link className="nav-link active" to="/dashboard">
                Dashboard
              </Link>
            </li>
            <li>
              <HashLink smooth to="/#about"></HashLink>
            </li>
            <li>
              <HashLink smooth to="/#about"></HashLink>
            </li>
          </ul>
        )}
      </div>
    </>
  );
}

export default Navbar;
