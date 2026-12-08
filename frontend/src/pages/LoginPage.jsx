import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../services/api";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      navigate(role === "doctor" ? "/doctor" : "/my-appointments", { replace: true });
    }
  }, [token, role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (mode === "login") {
        const data = await loginUser({ email, password });
        login(data.user, data.token);
        navigate(data.user.role === "doctor" ? "/doctor" : "/my-appointments");
      } else {
        await registerUser({ name, email, phone, password });
        setSuccessMsg("Registration successful! Please sign in with your credentials.");
        setMode("login");
        setPassword("");
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="auth-wrapper card">
        <div style={{ marginBottom: "1.25rem", textAlign: "center" }}>
          <h1 className="page-title" style={{ fontSize: "1.45rem" }}>
            Welcome to MediSlot
          </h1>
          <p className="page-subtitle">Clinic Appointment Booking System</p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === "login" ? "active" : ""}`}
            onClick={() => {
              setMode("login");
              setError("");
              setSuccessMsg("");
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === "register" ? "active" : ""}`}
            onClick={() => {
              setMode("register");
              setError("");
              setSuccessMsg("");
            }}
          >
            Patient Register
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number (10 digits)</label>
                <input
                  id="phone"
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  pattern="\d{10}"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              minLength={6}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? mode === "login"
                ? "Signing in..."
                : "Creating account..."
              : mode === "login"
              ? "Sign In"
              : "Register as Patient"}
          </button>
        </form>

        {mode === "login" && (
          <div className="demo-accounts">
            <p className="demo-title">Demo Accounts (Click to Fill)</p>
            <div className="demo-buttons">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setEmail("patient@medislot.com");
                  setPassword("Patient@123");
                }}
              >
                Patient
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setEmail("doctor@medislot.com");
                  setPassword("Doctor@123");
                }}
              >
                Doctor
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setEmail("admin@medislot.com");
                  setPassword("Admin@123");
                }}
              >
                Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
