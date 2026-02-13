import { useNavigate } from "react-router-dom";

export default function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.heading}>
          🎧 Voice Communication Platform
        </h1>

        <p style={styles.tagline}>
          Talk to AI instantly. Switch to a human when you need help.
        </p>

        <div style={styles.roleGrid}>
          <div style={styles.roleCard}>
            <h2>🙋 Customer</h2>
            <p>
              Start with AI support and request a human agent anytime.
            </p>
            <button
              className="primary"
              style={styles.cta}
              onClick={() => navigate("/customer")}
            >
              Continue as Customer
            </button>
          </div>

          <div style={styles.roleCard}>
            <h2>👨‍💼 Agent</h2>
            <p>
              Receive incoming calls and assist customers in real time.
            </p>
            <button
              className="secondary"
              style={styles.cta}
              onClick={() => navigate("/agent")}
            >
              Continue as Agent
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #eef2ff, #f8fafc)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  container: {
    maxWidth: 900,
    width: "100%",
    padding: "40px 20px",
    textAlign: "center"
  },
  heading: {
    fontSize: 36,
    marginBottom: 10
  },
  tagline: {
    fontSize: 18,
    color: "#555",
    marginBottom: 40
  },
  roleGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 30
  },
  roleCard: {
    background: "#fff",
    padding: 30,
    borderRadius: 14,
    boxShadow: "0 20px 40px rgba(0,0,0,0.08)"
  },
  cta: {
    marginTop: 20,
    padding: "12px 18px",
    fontSize: 15
  }
};
