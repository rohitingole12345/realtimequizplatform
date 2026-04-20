import { useState } from "react";

function AuthPage({ onLogin, onRegister, loading }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const submitLabel = mode === "login" ? "Sign In" : "Create Account";

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (mode === "login") {
      await onLogin({
        email: form.email,
        password: form.password
      });
      return;
    }

    await onRegister(form);
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-5xl rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-panel backdrop-blur md:p-10">
        <div className="grid gap-8 md:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <span className="inline-flex rounded-full border border-brand/40 bg-brand/10 px-4 py-1 text-sm font-semibold uppercase tracking-[0.25em] text-brand">
              Internship Project
            </span>
            <div className="space-y-4">
              <h1 className="max-w-2xl text-4xl font-black leading-tight text-white md:text-6xl">
                Real-time Multiplayer Quiz Platform
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
                Login, create quiz rooms, invite players, compete live, and track
                global rankings from one full-stack project.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                "JWT authentication",
                "Socket.IO multiplayer rooms",
                "Live scoring and rankings"
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 text-sm text-slate-200"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-[1.75rem] border border-white/10 bg-slate-950/70 p-6"
          >
            <div className="space-y-6">
              <div className="flex gap-2 rounded-2xl bg-slate-900 p-1">
                {["login", "register"].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMode(value)}
                    className={`flex-1 rounded-2xl px-4 py-2 text-sm font-bold transition ${
                      mode === value
                        ? "bg-brand text-slate-950"
                        : "text-slate-300"
                    }`}
                  >
                    {value === "login" ? "Login" : "Register"}
                  </button>
                ))}
              </div>

              {mode === "register" ? (
                <label className="block space-y-2">
                  <span className="text-sm font-medium text-slate-200">Full Name</span>
                  <input
                    value={form.name}
                    onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                    placeholder="e.g. Priya Sharma"
                    className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-brand"
                  />
                </label>
              ) : null}

              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-200">Email</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                  placeholder="student@example.com"
                  className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-brand"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-200">Password</span>
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                  placeholder="minimum 6 characters"
                  className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-brand"
                />
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-brand px-4 py-3 text-base font-bold text-slate-950 transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Please wait..." : submitLabel}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

export default AuthPage;
