import { createElement, useState } from "react";
import { QrCode } from "lucide-react";
import { ScrollText } from "lucide-react";
import { Landmark } from "lucide-react";
import { HeartHandshake } from "lucide-react";
import { IdCard, FileCheck2, Building2, UsersRound, BriefcaseBusiness } from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { PanelLeft, LogOut, Settings, UserRound, LayoutDashboard, ShieldCheck } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { message } from "../../api/http";
import { roles } from "../../utils/roles";
import { menu } from "../../features/registrar/resources";
import { academicMenu } from "../../features/academics/menu";
import { teachingMenu } from "../../features/teaching/data";
import { opsMenu } from "../../features/operations/menu";
import { Brand, Modal, Button } from "../ui";
const links = [
  ["/", "Overview", LayoutDashboard, "dashboard"],
  ["/desk", "Academic desk", QrCode, "desk"],
  ["/support", "Student support", HeartHandshake, "support"],
  ["/registry", "College records", ScrollText, "registry"],
  ["/institution", "Institution", Landmark, "institution"],
  ["/exams", "Examinations", FileCheck2, "exams"],
  ["/campus", "Campus services", Building2, "campus"],
  ["/family", "Family portal", UsersRound, "family"],
  ["/careers", "Careers", BriefcaseBusiness, "careers"],
  ...academicMenu,
  ...teachingMenu,
  ...opsMenu,
  ...menu,
  ["/profile", "My profile", UserRound, "profile"],
  ["/documents", "My documents", IdCard, "documents"],
  ["/access", "Permissions", ShieldCheck, "profile"],
  ["/settings", "System settings", Settings, "settings"],
];
export default function Shell() {
  const { user, can, signOut, announce } = useAuth();
  const [collapsed, toggle] = useState(false);
  const [mobile, drawer] = useState(false);
  const [leaving, confirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const { pathname } = useLocation();
  async function logout() {
    setBusy(true);
    try {
      await signOut();
    } catch (e) {
      announce(message(e));
      setBusy(false);
    }
  }
  const nav = (
    <nav aria-label="Workspace">
      {links
        .filter((item) => can("read", item[3]))
        .map(([url, text, Icon]) => (
          <NavLink
            key={url}
            to={url}
            end
            onClick={() => drawer(false)}
            title={text}
            aria-label={text}
          >
            {createElement(Icon, { size: 19, "aria-hidden": true })}
            <span>{text}</span>
          </NavLink>
        ))}
      <button
        title="Sign out"
        aria-label="Sign out"
        onClick={() => {
          drawer(false);
          confirm(true);
        }}
      >
        <LogOut size={19} />
        <span>Sign out</span>
      </button>
    </nav>
  );
  return (
    <div className={"shell " + (collapsed ? "collapsed" : "")}>
      <header className="sticky top-0 z-20 backdrop-blur-xl">
        <div>
          <button
            aria-label="Toggle sidebar"
            aria-expanded={!collapsed}
            className="hidden md:block"
            onClick={() => toggle(!collapsed)}
          >
            <PanelLeft size={21} />
          </button>
          <button aria-label="Open navigation" className="md:hidden" onClick={() => drawer(true)}>
            <PanelLeft size={21} />
          </button>
          <Brand />
          <span className="ml-auto hidden sm:inline text-sm">{roles[user.role][0]}</span>
          <NavLink className="avatar" aria-label="My account" to="/profile">
            {user.name.slice(0, 1)}
          </NavLink>
        </div>
      </header>
      <div className="workspace">
        <aside className="hidden md:block">{nav}</aside>
        <main key={pathname}>
          <Outlet />
        </main>
      </div>
      {mobile && (
        <Modal title="Navigation" onClose={() => drawer(false)}>
          {nav}
        </Modal>
      )}
      {leaving && (
        <Modal title="Sign out of Campus OS?" onClose={() => confirm(false)}>
          <div className="flex justify-end items-center gap-6">
            <button onClick={() => confirm(false)}>Cancel</button>
            <Button busy={busy} onClick={logout}>
              Sign out
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
