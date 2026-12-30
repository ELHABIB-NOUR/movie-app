import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Link, NavLink, useNavigate } from "react-router-dom";
import Home from "./pages/home";
import Moviedetail from "./pages/moviedetail";
import Watchlist from "./pages/watchlist";
import Login from "./pages/login";
import Signup from "./pages/singup";
import Search from "./pages/search";
import Profile from "./pages/profile";
import { useAuth } from "./hooks/useAuth";
import { logout } from "./services/auth";

function Sidebar() {
  const linkBase = "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition";
  const linkClass = ({ isActive }) =>
    `${linkBase} ${isActive ? "bg-[#1f3a36] text-[#4fd1b3]" : "text-gray-400 hover:bg-[#232323] hover:text-white"}`;

  return (
    <aside className="hidden w-64 shrink-0 border-r border-white/5 bg-[#1a1a1a] px-5 py-6 lg:flex lg:flex-col">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4fd1b3] font-bold text-black">
          P
        </div>
        <div>
          <p className="text-lg font-semibold tracking-wide text-white">PrimeVision</p>
          <p className="text-xs text-gray-500">Movie dashboard</p>
        </div>
      </div>

      <div className="space-y-2">
        <NavLink to="/" end className={linkClass}>
          <span>Home</span>
        </NavLink>
        <NavLink to="/search" className={linkClass}>
          <span>Explore</span>
        </NavLink>
        <NavLink to="/watchlist" className={linkClass}>
          <span>Favourites</span>
        </NavLink>
      </div>

      <div className="my-6 border-t border-white/10" />

      <div className="space-y-2">
        <NavLink to="/profile" className={linkClass}>
          <span>Profile</span>
        </NavLink>
        <div className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-500">
          <span>Settings</span>
        </div>
      </div>

      <div className="mt-auto pt-8">
        <p className="mb-4 px-2 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
          Continue Watching
        </p>
        <div className="space-y-3 px-2 text-sm text-gray-400">
          <div className="rounded-xl bg-[#222] p-3">
            <p className="text-white">Chernobyl</p>
            <p className="text-xs text-gray-500">Episode 3 of 5</p>
          </div>
          <div className="rounded-xl bg-[#222] p-3">
            <p className="text-white">Snowpiercer</p>
            <p className="text-xs text-gray-500">1h 12m left</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function Topbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [term, setTerm] = useState("");

  async function handleLogout() {
    try {
      await logout();
    } catch (err) {
      console.error(err.message);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    const trimmed = term.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header className="flex flex-col gap-4 border-b border-white/5 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
      <div className="flex items-center gap-3">
        <div className="rounded-full border border-white/10 bg-[#1f1f1f] px-4 py-2 text-sm text-gray-300">
          All
        </div>
        <form onSubmit={handleSearch} className="w-full md:w-[420px]">
          <input
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search movies..."
            className="w-full rounded-full border border-white/10 bg-[#1f1f1f] px-5 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none focus:border-[#4fd1b3]"
          />
        </form>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden text-gray-400 md:block">🔔</div>
        {user ? (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-white">{user.displayName || "User"}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-full border border-white/10 px-4 py-2 text-sm text-gray-300 hover:border-[#4fd1b3] hover:text-white"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-gray-300 hover:text-white">
              Login
            </Link>
            <Link
              to="/signup"
              className="rounded-full bg-[#4fd1b3] px-4 py-2 text-sm font-medium text-black hover:bg-[#6fe0c8]"
            >
              Sign up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#141414] text-white">
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            <main className="flex-1 px-4 py-6 md:px-8">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/movie/:id" element={<Moviedetail />} />
                <Route path="/watchlist" element={<Watchlist />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/search" element={<Search />} />
                <Route path="/profile" element={<Profile />} />
              </Routes>
            </main>
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
}
