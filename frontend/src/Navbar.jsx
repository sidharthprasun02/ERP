import { useState } from "react";
import { Link } from "react-router-dom";
import { HashLink } from "react-router-hash-link";

import "./Navbar.css";

function Navbar() {
  const [openMenu, setOpenMenu] = useState(null);

  const menus = [
    {
      name: "Academic",
      submenu: ["Time Table", "Attendance", "Assignments", "Syllabus"],
    },
    {
      name: "Fees",
      submenu: ["Fees Dashboard", "Demand Letter", "Transaction History"],
    },
    {
      name: "Library",
    },
    {
      name: "Exam",
    },
    {
      name: "Extra Curricular",
      submenu: ["Clubs", "Sports", "Events", "NCC"],
    },
    {
      name: "Hostel & Transport",
      submenu: ["Hostel Info", "Transport Info"],
    },
  ];

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light sticky-top shadow-sm px-5 py-3">
      <Link className="navbar-brand fw-bold text-primary" to="/">
        CampusOS
      </Link>
      <div className="collapse navbar-collapse justify-content-end">
        <ul className="navbar-nav">
          {menus.map((menu, idx) => (
            <li
              key={idx}
              className={`nav-item dropdown ${
                openMenu === menu.name ? "show" : ""
              }`}
              onMouseEnter={() => setOpenMenu(menu.name)}
              onMouseLeave={() => setOpenMenu(null)}
              style={{ marginRight: "1rem" }}
            >
              <Link
                className="nav-link"
                to={`/${menu.name.replace(/\s+/g, "").toLowerCase()}`}
                id={`navbarDropdown${idx}`}
              >
                {menu.name}
              </Link>
              {menu.submenu && (
                <div
                  className={`dropdown-menu ${
                    openMenu === menu.name ? "show" : ""
                  }`}
                  aria-labelledby={`navbarDropdown${idx}`}
                >
                  {menu.submenu.map((item, i) => (
                    <HashLink
                      key={i}
                      className="dropdown-item"
                      smooth
                      to={`/${menu.name
                        .replace(/\s+/g, "")
                        .toLowerCase()}#${item
                        .replace(/\s+/g, "")
                        .toLowerCase()}`}
                    >
                      {item}
                    </HashLink>
                  ))}
                </div>
              )}
            </li>
          ))}
          <li className="profile">
            <Link to="#">
              <i class="fa-solid fa-user"></i>
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
