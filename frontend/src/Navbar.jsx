import React from "react";
import "Academic.jsx";
import { Link } from "react-router-dom";

function Navbar() {
  return (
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
              <li className="nav-item">
                <Link className="nav-link active" to="/academic">
                  Academic
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" to="/fees">
                  Fees
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" to="/library">
                  Library
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" to="/exam">
                  Exam
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" to="/extra-curricular">
                  Extra Curricular
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" to="/extra-curricular">
                  Extra Curricular
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link active" to="/hostel-and-transport">
                  Hostel & Transport
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  className="nav-link active"
                  aria-current="page"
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
  );
}

export default Navbar;
