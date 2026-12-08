import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NavBar = () => {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === "doctor" ? "/doctor" : "/my-appointments") : "/"} className="brand">
          <span className="brand-icon">+</span>
          <span>MediSlot</span>
        </Link>

        {token && (
          <nav className="nav-links">
            {role === "doctor" ? (
              <NavLink
                to="/doctor"
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                Doctor Panel
              </NavLink>
            ) : role === "admin" ? (
              <NavLink
                to="/my-appointments"
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                All Appointments
              </NavLink>
            ) : (
              <>
                <NavLink
                  to="/book"
                  className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                >
                  Book Appointment
                </NavLink>
                <NavLink
                  to="/my-appointments"
                  className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
                >
                  My Appointments
                </NavLink>
              </>
            )}
          </nav>
        )}

        <div className="nav-actions">
          {token ? (
            <>
              <div className="user-pill">
                <span className="user-name">{user?.name || "User"}</span>
                <span className="role-tag">{role}</span>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/" className="nav-link">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default NavBar;
