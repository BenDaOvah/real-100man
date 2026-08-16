"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Loader2 } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    setLoading(false);

    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      setError("Incorrect password.");
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f4ec] px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[380px] rounded-[1.5rem] bg-white p-8 shadow-[0_10px_30px_rgba(19,36,31,0.08)] sm:p-10"
      >
        <div className="mx-auto mb-6 grid size-14 place-items-center rounded-full bg-[#10201b] text-[#d9b15d]">
          <LockKeyhole className="size-6" />
        </div>
        <h1 className="text-center font-display text-3xl tracking-[-0.04em] text-[#13241f]">
          Admin
        </h1>
        <p className="mt-1 text-center text-sm text-[#53635d]">
          The $100 Man — owner dashboard
        </p>

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          className="field-input mt-7"
        />

        {error && <p className="mt-3 text-sm text-[#c0392b]">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#d9b15d] px-6 py-3.5 font-extrabold text-[#10201b] transition hover:-translate-y-0.5 hover:bg-[#eccb7d] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 className="size-4 animate-spin" />}
          {loading ? "Checking..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
