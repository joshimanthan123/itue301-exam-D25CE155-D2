import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  ShieldCheck,
  Stethoscope,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight
} from "lucide-react";
import { loginUser, registerUser, getDoctors } from "../services/api";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [doctors, setDoctors] = useState([]);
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

  useEffect(() => {
    let active = true;
    getDoctors()
      .then((res) => {
        if (active) setDoctors(res.doctors || []);
      })
      .catch(() => {
        // Non-blocking on landing page
      });
    return () => {
      active = false;
    };
  }, []);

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

  const availableDoctorsCount = doctors.filter((d) => d.isAvailable).length;
  const minFee =
    doctors.length > 0 ? Math.min(...doctors.map((d) => d.consultationFee)) : 500;

  return (
    <div className="landing-section">
      <div className="hero-grid">
        {/* Left Hero Column */}
        <motion.div
          className="hero-panel"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="hero-badge">
            <Sparkles size={14} />
            <span>Smart Clinic Scheduling &bull; Instant Confirmation</span>
          </div>

          <h1 className="hero-title">
            Your Health, <span>Our Priority.</span>
          </h1>
          <p className="hero-desc">
            Book appointments with trusted healthcare professionals. Quality care,
            simplified scheduling for in-person and video consultations.
          </p>

          {/* Subtle Medical SVG Illustration */}
          <div className="hero-illustration">
            <div style={{ display: "flex", alignItems: "center", gap: "1.1rem", flexWrap: "wrap" }}>
              <motion.svg
                width="74"
                height="74"
                viewBox="0 0 80 80"
                fill="none"
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <rect width="80" height="80" rx="20" fill="url(#medGrad)" fillOpacity="0.16" />
                <path
                  d="M34 20H46V34H60V46H46V60H34V46H20V34H34V20Z"
                  fill="url(#medGrad)"
                />
                <defs>
                  <linearGradient id="medGrad" x1="12" y1="12" x2="68" y2="68" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#0f766e" />
                    <stop offset="1" stopColor="#0284c7" />
                  </linearGradient>
                </defs>
              </motion.svg>
              <div style={{ flex: 1, minWidth: "200px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontWeight: 700, fontSize: "1.02rem" }}>
                  <ShieldCheck size={18} color="var(--primary)" />
                  <span>Verified Clinic Specialists</span>
                </div>
                <p style={{ fontSize: "0.86rem", color: "var(--muted)", marginTop: "0.2rem" }}>
                  Real-time slot availability, transparent consultation fees, and instant
                  video visit discounts (20% off).
                </p>
              </div>
            </div>
          </div>

          <div className="hero-stats-row">
            <div className="mini-stat">
              <div className="mini-stat-value">{doctors.length}</div>
              <div className="mini-stat-label">Clinic Doctors</div>
            </div>
            <div className="mini-stat">
              <div className="mini-stat-value">{availableDoctorsCount}</div>
              <div className="mini-stat-label">Available Now</div>
            </div>
            <div className="mini-stat">
              <div className="mini-stat-value">₹{minFee}+</div>
              <div className="mini-stat-label">Consultation Fee</div>
            </div>
          </div>
        </motion.div>

        {/* Right Auth Card Column */}
        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
        >
          <div style={{ marginBottom: "1.1rem" }}>
            <h2 style={{ fontSize: "1.3rem", fontWeight: 700 }}>
              {mode === "login" ? "Sign in to MediSlot" : "Create Patient Account"}
            </h2>
            <p style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
              {mode === "login"
                ? "Access your appointments or clinic schedule"
                : "Register in seconds to book your consultation"}
            </p>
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

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}
          {successMsg && (
            <div className="alert alert-success">
              <CheckCircle2 size={17} />
              <span>{successMsg}</span>
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit}>
            {mode === "register" && (
              <>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <div className="input-wrap">
                    <User size={16} className="input-icon" />
                    <input
                      id="name"
                      type="text"
                      className="form-control has-left-icon"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number (10 digits)</label>
                  <div className="input-wrap">
                    <Phone size={16} className="input-icon" />
                    <input
                      id="phone"
                      type="tel"
                      className="form-control has-left-icon"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      pattern="\d{10}"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  id="email"
                  type="email"
                  className="form-control has-left-icon"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrap">
                <Lock size={16} className="input-icon" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="form-control has-left-icon has-right-icon"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="eye-toggle"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} />
                  {mode === "login" ? "Signing in..." : "Creating account..."}
                </>
              ) : (
                <>
                  {mode === "login" ? "Sign In" : "Register as Patient"}
                  <ArrowRight size={16} />
                </>
              )}
            </motion.button>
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
        </motion.div>
      </div>

      {/* Featured Doctors Section (from live GET /api/v1/doctors) */}
      {doctors.length > 0 && (
        <section className="featured-section">
          <div className="section-heading">
            <div>
              <h2 className="page-title" style={{ fontSize: "1.4rem" }}>
                Our Clinic Specialists
              </h2>
              <p className="page-subtitle">
                Live availability and consultation fees from our clinic directory
              </p>
            </div>
          </div>

          <div className="doctors-grid">
            {doctors.map((doc, idx) => {
              const docInitials = doc.name
                .replace(/^Dr\.\s*/i, "")
                .split(" ")
                .map((p) => p[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <motion.article
                  key={doc._id}
                  className="doctor-card"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.05 }}
                >
                  <div className="doctor-card-top">
                    <div className="doctor-avatar">{docInitials}</div>
                    <div>
                      <h3 style={{ fontSize: "1.02rem", fontWeight: 700 }}>{doc.name}</h3>
                      <p
                        style={{
                          fontSize: "0.84rem",
                          color: "var(--muted)",
                          display: "flex",
                          alignItems: "center",
                          gap: "0.3rem"
                        }}
                      >
                        <Stethoscope size={13} />
                        {doc.specialization}
                      </p>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderTop: "1px solid var(--border)",
                      paddingTop: "0.75rem"
                    }}
                  >
                    <div>
                      <span style={{ fontSize: "0.74rem", color: "var(--muted)", display: "block" }}>
                        In-Person Fee
                      </span>
                      <strong style={{ color: "var(--primary)", fontSize: "1.05rem" }}>
                        ₹{doc.consultationFee}
                      </strong>
                    </div>
                    <span className={`avail-pill ${doc.isAvailable ? "open" : "closed"}`}>
                      {doc.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default LoginPage;
