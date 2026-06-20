import { useState } from "react";
import { Link } from "react-router-dom";
import { resetPassword } from "../../services/authService";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState(null); // "success" | "error"
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);
        try {
            await resetPassword(email);
            setStatus("success");
            setMessage("Reset link sent! Check your inbox.");
        } catch {
            setStatus("error");
            setMessage("Could not send reset email. Please check the address.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <div className="auth-logo-inner">🔑</div>
                </div>

                <div className="auth-heading">
                    <h1>Forgot Password</h1>
                    <p>Enter your email to receive a reset link</p>
                </div>

                <form className="auth-form" onSubmit={handleReset}>
                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="admin@university.edu"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            disabled={status === "success"}
                        />
                    </div>

                    {status === "success" && (
                        <div className="auth-success">
                            ✅ {message}
                        </div>
                    )}

                    {status === "error" && (
                        <div className="auth-error">
                            ❌ {message}
                        </div>
                    )}

                    {status !== "success" && (
                        <button
                            type="submit"
                            className="btn btn-primary btn-lg w-full"
                            disabled={loading}
                            style={{ marginTop: 4, justifyContent: "center" }}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner spinner-sm" />
                                    Sending link...
                                </>
                            ) : (
                                "Send Reset Link →"
                            )}
                        </button>
                    )}

                    <div className="auth-links">
                        <Link to="/login">← Back to Sign In</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}