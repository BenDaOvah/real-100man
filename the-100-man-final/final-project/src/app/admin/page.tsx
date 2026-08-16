"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus, Trash2, Users, CalendarClock, ArrowRight } from "lucide-react";

type Application = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  serviceCategories: string;
  availability: string;
  bio: string;
  status: "new" | "reviewing" | "approved" | "declined";
  createdAt: string;
};

type AvailabilitySlot = {
  id: string;
  startTime: string;
  isBooked: boolean;
};

type WorkerWithAvailability = {
  id: string;
  name: string;
  isActive: boolean;
  availability: AvailabilitySlot[];
};

const STATUS_STYLES: Record<Application["status"], { bg: string; color: string }> = {
  new: { bg: "#dfe4f2", color: "#3a4f7a" },
  reviewing: { bg: "#f3e7c7", color: "#8a6a1f" },
  approved: { bg: "#e2e9de", color: "#557b54" },
  declined: { bg: "#fbe4e1", color: "#c0392b" },
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"applications" | "availability">("applications");

  const [applications, setApplications] = useState<Application[]>([]);
  const [appsLoading, setAppsLoading] = useState(true);
  const [appFilter, setAppFilter] = useState<"all" | Application["status"]>("new");

  const [workers, setWorkers] = useState<WorkerWithAvailability[]>([]);
  const [workersLoading, setWorkersLoading] = useState(true);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("");
  const [newSlotDate, setNewSlotDate] = useState("");
  const [addingSlot, setAddingSlot] = useState(false);
  const [slotError, setSlotError] = useState("");

  useEffect(() => {
    loadApplications();
    loadWorkers();
  }, []);

  async function loadApplications() {
    setAppsLoading(true);
    const res = await fetch("/api/admin/applications");
    if (res.ok) setApplications(await res.json());
    setAppsLoading(false);
  }

  async function loadWorkers() {
    setWorkersLoading(true);
    const res = await fetch("/api/admin/workers");
    if (res.ok) {
      const data: WorkerWithAvailability[] = await res.json();
      setWorkers(data);
      if (data.length > 0 && !selectedWorkerId) setSelectedWorkerId(data[0].id);
    }
    setWorkersLoading(false);
  }

  async function updateApplicationStatus(id: string, status: Application["status"]) {
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    await fetch(`/api/admin/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  async function addSlot() {
    if (!selectedWorkerId || !newSlotDate) return;
    setAddingSlot(true);
    setSlotError("");

    const res = await fetch(`/api/admin/workers/${selectedWorkerId}/availability`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startTime: new Date(newSlotDate).toISOString() }),
    });

    setAddingSlot(false);

    if (res.ok) {
      setNewSlotDate("");
      loadWorkers();
    } else {
      const body = await res.json().catch(() => ({}));
      setSlotError(body.error || "Could not add that date.");
    }
  }

  async function deleteSlot(slotId: string, isBooked: boolean) {
    if (isBooked) {
      const confirmed = window.confirm(
        "This date already has a booking against it. Delete anyway? The customer's request will stay on record but lose its linked date.",
      );
      if (!confirmed) return;
    }

    await fetch(`/api/admin/availability/${slotId}${isBooked ? "?force=true" : ""}`, {
      method: "DELETE",
    });
    loadWorkers();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const pendingApps = applications.filter((a) => a.status === "new").length;
  const visibleApps = applications.filter((a) => (appFilter === "all" ? true : a.status === appFilter));
  const selectedWorker = workers.find((w) => w.id === selectedWorkerId);

  function displayDate(value: string) {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
  }

  return (
    <div className="min-h-screen bg-[#eef0e8] text-[#13241f]">
      <header className="border-b border-[#13241f]/10 bg-[#f7f4ec]">
        <div className="mx-auto flex min-h-20 w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span className="inline-flex items-center gap-2 font-display text-2xl tracking-[-0.04em]">
            <span className="grid size-8 place-items-center rounded-full bg-[#d9b15d] text-[#10201b]">$</span>
            The $100 Man — Admin
          </span>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-full border border-[#13241f]/15 px-4 py-2 text-sm font-bold transition hover:bg-white"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <p className="eyebrow">Owner dashboard</p>
        <h1 className="mt-3 font-display text-4xl tracking-[-0.05em] sm:text-5xl">
          Applications and availability.
        </h1>

        {/* Tabs */}
        <div className="mt-8 flex gap-2">
          <button
            onClick={() => setTab("applications")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
              tab === "applications" ? "bg-[#10201b] text-[#fcf8ed]" : "bg-white text-[#53635d] hover:bg-[#e2e9de]"
            }`}
          >
            <Users className="size-4" /> Applications
            {pendingApps > 0 && (
              <span className="rounded-full bg-[#d9b15d] px-2 py-0.5 text-xs font-extrabold text-[#10201b]">
                {pendingApps}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab("availability")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
              tab === "availability" ? "bg-[#10201b] text-[#fcf8ed]" : "bg-white text-[#53635d] hover:bg-[#e2e9de]"
            }`}
          >
            <CalendarClock className="size-4" /> Availability
          </button>
        </div>

        {/* ── Applications tab ─────────────────────────────────── */}
        {tab === "applications" && (
          <section className="mt-8">
            <div className="flex gap-2">
              {(["new", "reviewing", "approved", "declined", "all"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setAppFilter(f)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                    appFilter === f ? "bg-[#10201b] text-[#fcf8ed]" : "bg-white text-[#53635d] hover:bg-[#e2e9de]"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {appsLoading && <p className="mt-6 text-sm text-[#53635d]">Loading applications...</p>}

            {!appsLoading && visibleApps.length === 0 && (
              <div className="mt-6 rounded-2xl bg-white p-6 text-sm text-[#65756e]">
                No applications in this view.
              </div>
            )}

            <div className="mt-6 flex flex-col gap-4">
              {visibleApps.map((app) => {
                const s = STATUS_STYLES[app.status];
                return (
                  <article key={app.id} className="rounded-[1.25rem] bg-white p-6 shadow-[0_4px_16px_rgba(19,36,31,0.06)]">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-extrabold">{app.fullName}</p>
                        <p className="mt-0.5 text-sm text-[#65756e]">
                          {app.email} · {app.phone}
                        </p>
                      </div>
                      <span
                        className="status-pill"
                        style={{ background: s.bg, color: s.color }}
                      >
                        {app.status}
                      </span>
                    </div>

                    <p className="mt-4 text-sm font-bold text-[#557b54]">{app.serviceCategories}</p>
                    <p className="mt-1 text-sm text-[#53635d]">Available: {app.availability}</p>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#53635d]">{app.bio}</p>
                    <p className="mt-3 text-xs text-[#91a097]">Applied {displayDate(app.createdAt)}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {(["new", "reviewing", "approved", "declined"] as const)
                        .filter((s2) => s2 !== app.status)
                        .map((s2) => (
                          <button
                            key={s2}
                            onClick={() => updateApplicationStatus(app.id, s2)}
                            className="rounded-full border border-[#13241f]/15 px-3.5 py-1.5 text-xs font-bold capitalize text-[#53635d] transition hover:bg-[#f0ede4]"
                          >
                            Mark {s2}
                          </button>
                        ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Availability tab ─────────────────────────────────── */}
        {tab === "availability" && (
          <section className="mt-8">
            {workersLoading && <p className="text-sm text-[#53635d]">Loading workers...</p>}

            {!workersLoading && workers.length === 0 && (
              <div className="rounded-2xl bg-white p-6 text-sm text-[#65756e]">
                No workers found. Seed at least one worker first.
              </div>
            )}

            {!workersLoading && workers.length > 0 && (
              <>
                <div className="flex flex-wrap gap-2">
                  {workers.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => setSelectedWorkerId(w.id)}
                      className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                        selectedWorkerId === w.id ? "bg-[#10201b] text-[#fcf8ed]" : "bg-white text-[#53635d] hover:bg-[#e2e9de]"
                      }`}
                    >
                      {w.name}
                      {!w.isActive && <span className="ml-1.5 text-xs opacity-70">(inactive)</span>}
                    </button>
                  ))}
                </div>

                {selectedWorker && (
                  <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
                    {/* Add a new slot */}
                    <div className="rounded-[1.25rem] bg-white p-6 shadow-[0_4px_16px_rgba(19,36,31,0.06)]">
                      <h2 className="font-display text-2xl tracking-[-0.03em]">Add a date</h2>
                      <p className="mt-1 text-sm text-[#65756e]">
                        Add availability for {selectedWorker.name} — any date, no limit, whenever you want.
                      </p>
                      <label className="mt-5 block">
                        <span className="mb-2 block text-sm font-extrabold text-[#263932]">Date & time</span>
                        <input
                          type="datetime-local"
                          value={newSlotDate}
                          onChange={(e) => setNewSlotDate(e.target.value)}
                          className="field-input"
                        />
                      </label>
                      {slotError && <p className="mt-2 text-sm text-[#c0392b]">{slotError}</p>}
                      <button
                        onClick={addSlot}
                        disabled={addingSlot || !newSlotDate}
                        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#d9b15d] px-5 py-3 font-extrabold text-[#10201b] transition hover:-translate-y-0.5 hover:bg-[#eccb7d] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Plus className="size-4" /> {addingSlot ? "Adding..." : "Add date"}
                      </button>
                    </div>

                    {/* Existing slots */}
                    <div className="rounded-[1.25rem] bg-white p-6 shadow-[0_4px_16px_rgba(19,36,31,0.06)]">
                      <h2 className="font-display text-2xl tracking-[-0.03em]">Current dates</h2>
                      <p className="mt-1 text-sm text-[#65756e]">
                        {selectedWorker.availability.length} total — past and future, booked and open.
                      </p>

                      {selectedWorker.availability.length === 0 && (
                        <p className="mt-5 text-sm text-[#91a097]">No dates added yet.</p>
                      )}

                      <div className="mt-5 flex flex-col divide-y divide-[#13241f]/10">
                        {selectedWorker.availability.map((slot) => (
                          <div key={slot.id} className="flex items-center justify-between gap-3 py-3">
                            <div className="flex items-center gap-3">
                              <span
                                className="status-pill"
                                style={
                                  slot.isBooked
                                    ? { background: "#fbe4e1", color: "#c0392b" }
                                    : { background: "#e2e9de", color: "#557b54" }
                                }
                              >
                                {slot.isBooked ? "Booked" : "Open"}
                              </span>
                              <span className="text-sm font-semibold">{displayDate(slot.startTime)}</span>
                            </div>
                            <button
                              onClick={() => deleteSlot(slot.id, slot.isBooked)}
                              className="grid size-8 place-items-center rounded-full text-[#91a097] transition hover:bg-[#fbe4e1] hover:text-[#c0392b]"
                              aria-label="Remove this date"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        <a
          href="/"
          className="mt-10 inline-flex items-center gap-2 text-sm font-bold text-[#557b54] hover:text-[#13241f]"
        >
          View public site <ArrowRight className="size-4" />
        </a>
      </main>
    </div>
  );
}
