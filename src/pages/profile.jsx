import { useAuth } from "../hooks/useAuth";

export default function Profile() {
  const { user, loading } = useAuth();

  if (loading) return <p className="text-gray-400">Loading...</p>;

  return (
    <div className="max-w-2xl rounded-3xl border border-white/5 bg-[#1a1a1a] p-8">
      <p className="text-sm uppercase tracking-[0.25em] text-[#4fd1b3]">Profile</p>
      <h1 className="mt-2 text-3xl font-bold text-white">Your account</h1>

      {user ? (
        <div className="mt-8 space-y-4 text-sm">
          <div className="rounded-2xl bg-[#141414] p-4">
            <p className="text-gray-500">Username</p>
            <p className="mt-1 text-white">{user.displayName || "No username"}</p>
          </div>
          <div className="rounded-2xl bg-[#141414] p-4">
            <p className="text-gray-500">Email</p>
            <p className="mt-1 text-white">{user.email}</p>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-gray-400">You are not logged in.</p>
      )}
    </div>
  );
}
