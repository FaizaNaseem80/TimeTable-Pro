import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signupUser } from "../../services/authService";

export default function Signup() {
    const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const getStrength = (pw) => {
        if (!pw) return 0;
        let s = 0;
        if (pw.length >= 8) s++;
        if (/[A-Z]/.test(pw)) s++;
        if (/[0-9]/.test(pw)) s++;
        if (/[^A-Za-z0-9]/.test(pw)) s++;
        return s;
    };

    const strength = getStrength(form.password);
    const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"][strength];
    const strengthColor = ["", "var(--danger)", "var(--warning)", "var(--info)", "var(--success)"][strength];

    const handleSignup = async (e) => {
        e.preventDefault();
        setError("");
        if (form.password !== form.confirm) {
            setError("Passwords do not match.");
            return;
        }
        if (form.password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }
        setLoading(true);
        try {
            await signupUser(form.email, form.password);
            navigate("/");
        } catch (err) {
            setError(err?.message || "Signup failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <div className="auth-logo-inner">🎓</div>
                </div>

                <div className="auth-heading">
                    <h1>Create Account</h1>
                    <p>Set up your university admin account</p>
                </div>

                <form className="auth-form" onSubmit={handleSignup}>
                    <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Dr. John Smith"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="admin@university.edu"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Min. 8 characters"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            required
                        />
                        {form.password && (
                            <div style={{ marginTop: 6 }}>
                                <div
                                    style={{
                                        display: "flex",
                                        gap: 4,
                                        marginBottom: 4,
                                    }}
                                >
                                    {[1, 2, 3, 4].map((i) => (
                                        <div
                                            key={i}
                                            style={{
                                                flex: 1,
                                                height: 3,
                                                borderRadius: 2,
                                                background:
                                                    i <= strength
                                                        ? strengthColor
                                                        : "rgba(255,255,255,0.08)",
                                                transition: "background 0.3s",
                                            }}
                                        />
                                    ))}
                                </div>
                                <span
                                    style={{
                                        fontSize: 11,
                                        color: strengthColor,
                                        fontWeight: 600,
                                    }}
                                >
                                    {strengthLabel}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Confirm Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Repeat password"
                            value={form.confirm}
                            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                            required
                        />
                    </div>

                    {error && <div className="auth-error">{error}</div>}

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg w-full"
                        disabled={loading}
                        style={{ marginTop: 4, justifyContent: "center" }}
                    >
                        {loading ? (
                            <>
                                <span className="spinner spinner-sm" />
                                Creating account...
                            </>
                        ) : (
                            "Create Account →"
                        )}
                    </button>

                    <div className="auth-links">
                        Already have an account?
                        <Link to="/login">Sign In</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}