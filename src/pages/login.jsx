import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/auth";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-white/5 bg-[#1a1a1a] p-8 shadow-2xl">
      <p className="text-sm uppercase tracking-[0.25em] text-[#4fd1b3]">Welcome back</p>
      <h1 className="mt-2 text-3xl font-bold text-white">Login</h1>
      <p className="mt-2 text-sm text-gray-400">Sign in to continue to PrimeVision.</p>

      <form onSubmit={handleLogin} className="mt-8 space-y-4">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
          className="w-full rounded-2xl border border-white/10 bg-[#141414] px-4 py-3 text-sm text-white placeholder:text-gray-500 outline-none focus:border-[#4fd1b3]"
        />

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
          className="w-full rounded-2xl border border-white/10 bg-[#141414] px-4 py-3 text-sm text-white placeholder:text-gray-500 outline-none focus:border-[#4fd1b3]"
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[#4fd1b3] px-6 py-3 text-sm font-semibold text-black hover:bg-[#6fe0c8] disabled:opacity-60"
        >
          {submitting ? "Logging in..." : "Login"}
        </button>

        {error && <p className="text-sm text-red-400">Error: {error}</p>}
      </form>

      <p className="mt-6 text-sm text-gray-400">
        Don&apos;t have an account?{" "}
        <Link to="/signup" className="text-[#4fd1b3] hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default Login;
