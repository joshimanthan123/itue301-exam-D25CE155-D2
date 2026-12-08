import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  HeartPulse,
  CalendarPlus,
  CalendarCheck,
  Stethoscope,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  ChevronDown
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const NavBar = () => {
  const { user, token, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    logout();
    navigate("/");
  };

  const initials = (user?.name || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const homePath = token ? (role === "doctor" ? "/doctor" : "/my-appointments") : "/";

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="navbar-inner">
        <Link to={homePath} className="brand" onClick={() => setMobileOpen(false)}>
          <span className="brand-icon">
            <HeartPulse size={20} strokeWidth={2.2} />
          </span>
          <span>MediSlot</span>
        </Link>

        {token && (
          <nav className="nav-links">
            {role === "doctor" ? (
              <NavLink
                to="/doctor"
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                <Stethoscope size={16} />
                Doctor Panel
              </NavLink>
            ) : role === "admin" ? (
              <NavLink
                to="/my-appointments"
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                <CalendarCheck size={16} />
                All Appointments
              </NavLink>
            ) : (
              <>
                <NavLink
                  to="/book"
                  className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                >
                  <CalendarPlus size={16} />
                  Book Appointment
                </NavLink>
                <NavLink
                  to="/my-appointments"
                  className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                >
                  <CalendarCheck size={16} />
                  My Appointments
                </NavLink>
              </>
            )}
          </nav>
        )}

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {token ? (
            <div className="profile-menu-wrap desktop-only" ref={dropdownRef}>
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setDropdownOpen((o) => !o)}
              >
                <span className="avatar-circle">{initials}</span>
                <span style={{ fontWeight: 600 }}>{user?.name || "User"}</span>
                <span className="role-tag">{role}</span>
                <ChevronDown size={14} />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    className="dropdown-panel"
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                  >
                    <div className="dropdown-header">
                      <p>{user?.name}</p>
                      <span>{user?.email}</span>
                    </div>
                    <button type="button" className="dropdown-item" onClick={handleLogout}>
                      <LogOut size={15} />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link to="/" className="btn btn-primary btn-sm desktop-only">
              Sign In
            </Link>
          )}

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            {token ? (
              <>
                {role === "doctor" ? (
                  <NavLink
                    to="/doctor"
                    className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Stethoscope size={16} />
                    Doctor Panel
                  </NavLink>
                ) : role === "admin" ? (
                  <NavLink
                    to="/my-appointments"
                    className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                    onClick={() => setMobileOpen(false)}
                  >
                    <CalendarCheck size={16} />
                    All Appointments
                  </NavLink>
                ) : (
                  <>
                    <NavLink
                      to="/book"
                      className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                      onClick={() => setMobileOpen(false)}
                    >
                      <CalendarPlus size={16} />
                      Book Appointment
                    </NavLink>
                    <NavLink
                      to="/my-appointments"
                      className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                      onClick={() => setMobileOpen(false)}
                    >
                      <CalendarCheck size={16} />
                      My Appointments
                    </NavLink>
                  </>
                )}
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  style={{ marginTop: "0.35rem" }}
                  onClick={handleLogout}
                >
                  <LogOut size={15} />
                  Logout ({user?.name})
                </button>
              </>
            ) : (
              <Link
                to="/"
                className="btn btn-primary btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                Sign In / Register
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default NavBar;
