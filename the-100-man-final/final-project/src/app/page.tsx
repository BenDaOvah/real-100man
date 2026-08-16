"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Clock,
  DollarSign,
  HandHeart,
  Loader2,
  Mail,
  MapPin,
  Menu,
  Package,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  User,
  Users,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/site-header";
import { WorkerCard } from "@/components/worker-card";
import { WorkerBookingDialog } from "@/components/worker-booking-dialog";
import {
  SERVICE_CATEGORIES,
  SKILL_CATEGORIES,
  type Section,
  type Worker,
} from "@/lib/types";

const SERVICES = [
  {
    icon: Truck,
    title: "Moving & Lifting",
    desc: "Loading trucks, rearranging furniture, hauling heavy items up stairs.",
    color: "#d9b15d",
  },
  {
    icon: Sparkles,
    title: "Cleaning",
    desc: "Deep cleans, move-out refreshes, garages, and workspaces.",
    color: "#557b54",
  },
  {
    icon: Package,
    title: "Yard Work",
    desc: "Mowing, leaf clearing, brush removal, and seasonal cleanup.",
    color: "#d9b15d",
  },
  {
    icon: Wrench,
    title: "Handyman Help",
    desc: "Assembly, minor repairs, mounting, and general fix-it tasks.",
    color: "#557b54",
  },
  {
    icon: Briefcase,
    title: "Warehouse Work",
    desc: "Unloading, sorting, inventory counts, and packing support.",
    color: "#d9b15d",
  },
  {
    icon: Users,
    title: "Office Work",
    desc: "Filing, organizing, bookkeeping help, and administrative tasks.",
    color: "#557b54",
  },
  {
    icon: HandHeart,
    title: "Other",
    desc: "Describe your job. Driving, research, or anything else you need handled. We're not limited.",
    color: "#d9b15d",
  },
] as const;

const TRUST_BARS = [
  { icon: ShieldCheck, label: "Vetted workers" },
  { icon: DollarSign, label: "Flat $100 — no surprises" },
  { icon: Clock, label: "4 hours, your schedule" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Share the job",
    desc: "Tell us what you need handled — the more detail, the better the match.",
  },
  {
    step: "02",
    title: "Reserve your time",
    desc: "Pick a date that works. $100 covers four hours of focused labor.",
  },
  {
    step: "03",
    title: "Get it handled",
    desc: "A vetted worker shows up ready to work. You sit back or pitch in.",
  },
];

const PRICING_INCLUDES = [
  "Four hours of dedicated labor",
  "One reliable, vetted worker",
  "Your choice of date and time",
  "Reviewed before confirmation",
];

export default function Home() {
  const [section, setSection] = useState<Section>("home");
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/workers");
        if (!res.ok) throw new Error("Failed to load workers.");
        const data: Worker[] = await res.json();
        if (active) setWorkers(data);
      } catch {
        if (active) setWorkers([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function navigate(next: Section) {
    setSection(next);
  }

  function viewWorker(worker: Worker) {
    setSelectedWorker(worker);
    setDialogOpen(true);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f4ec] text-[#13241f]">
      <SiteHeader active={section} onNavigate={navigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={section}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {section === "home" && (
              <HomeSection
                workers={workers}
                loading={loading}
                onNavigate={navigate}
                onView={viewWorker}
              />
            )}
            {section === "men" && (
              <MenSection
                workers={workers}
                loading={loading}
                onNavigate={navigate}
                onView={viewWorker}
              />
            )}
            {section === "book" && <BookSection workers={workers} />}
            {section === "work" && <WorkSection />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigate} />

      <WorkerBookingDialog
        worker={selectedWorker}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}

/* ── Home Section ─────────────────────────────────────────────── */

function HomeSection({
  workers,
  loading,
  onNavigate,
  onView,
}: {
  workers: Worker[];
  loading: boolean;
  onNavigate: (s: Section) => void;
  onView: (w: Worker) => void;
}) {
  const featured = workers[0];
  return (
    <>
      {/* Hero */}
      <section className="dot-grid relative overflow-hidden bg-[#10201b] text-[#fcf8ed]">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <p className="eyebrow text-[#d9b15d]">The $100 Man</p>
            <h1 className="mt-4 font-display text-6xl leading-[0.95] tracking-[-0.055em] sm:text-7xl lg:text-8xl">
              Get it done.
            </h1>
            <p className="mt-4 font-display text-3xl tracking-[-0.03em] text-[#d9b15d] sm:text-4xl">
              $100 for 4 hours.
            </p>
            <p className="mt-5 max-w-md text-lg leading-8 text-[#e2e9de]">
              One worker. Four hours. One hundred dollars. Reliable help for
              moving, cleaning, yard work, handyman jobs, and almost anything
              else practical.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate("book")}
                className="inline-flex items-center gap-2 rounded-full bg-[#d9b15d] px-7 py-4 text-base font-extrabold text-[#10201b] transition hover:-translate-y-0.5 hover:bg-[#eccb7d] active:scale-[0.97]"
              >
                Book Now <ArrowRight className="size-5" />
              </button>
              <button
                onClick={() => onNavigate("men")}
                className="inline-flex items-center gap-2 rounded-full border border-[#fcf8ed]/20 px-6 py-4 text-base font-bold text-[#fcf8ed] transition hover:bg-white/10"
              >
                Meet our men
              </button>
            </div>
          </div>

          {/* What $100 gets you card */}
          <div className="rounded-[1.8rem] bg-white/[0.04] p-6 ring-1 ring-[#fcf8ed]/10 backdrop-blur-sm sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl tracking-[-0.02em]">
                What $100 gets you
              </h2>
              <span className="rounded-full bg-[#d9b15d] px-3 py-1 text-xs font-extrabold text-[#10201b]">
                No guesswork.
              </span>
            </div>
            <ul className="mt-6 space-y-3">
              {[
                "Help loading a truck for a move",
                "A garage cleaned out top to bottom",
                "Four hours of an extra pair of hands",
              ].map((example) => (
                <li
                  key={example}
                  className="flex items-center gap-3 text-[#e2e9de]"
                >
                  <CheckCircle2 className="size-5 shrink-0 text-[#557b54]" />
                  <span>{example}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { label: "Rate", value: "Flat" },
                { label: "Time", value: "4 hrs" },
                { label: "Plan", value: "Yours" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-[#10201b]/60 px-3 py-4 text-center ring-1 ring-[#fcf8ed]/8"
                >
                  <p className="font-display text-2xl text-[#d9b15d]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#91a097]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Trust bar */}
        <div className="border-t border-[#fcf8ed]/10 bg-[#0c1813]">
          <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-bold text-[#e2e9de]">
              {TRUST_BARS.map((bar) => (
                <span key={bar.label} className="flex items-center gap-2">
                  <bar.icon className="size-4 text-[#d9b15d]" />
                  {bar.label}
                </span>
              ))}
              <span className="text-[#91a097]">
                $100 covers labor hours only. Extra costs quoted before the job.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="eyebrow">What we handle</p>
        <h2 className="mt-3 font-display text-4xl tracking-[-0.04em] sm:text-5xl">
          Seven ways to put $100 to work.
        </h2>
        <p className="mt-3 max-w-2xl text-lg leading-7 text-[#53635d]">
          Pick a category or describe your own. We are not limited — if it takes
          hands and four hours, we can probably help.
        </p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <article
              key={service.title}
              className="rounded-[1.5rem] border border-[#13241f]/8 bg-white p-6 shadow-[0_8px_30px_rgba(19,36,31,0.04)] transition hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(19,36,31,0.09)]"
            >
              <div
                className="grid size-12 place-items-center rounded-2xl"
                style={{ backgroundColor: `${service.color}22` }}
              >
                <service.icon
                  className="size-6"
                  style={{ color: service.color }}
                />
              </div>
              <h3 className="mt-5 font-display text-2xl tracking-[-0.02em]">
                {service.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#53635d]">
                {service.desc}
              </p>
              <button
                onClick={() => onNavigate("book")}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#557b54] transition hover:gap-2.5 hover:text-[#13241f]"
              >
                Book this help <ArrowRight className="size-4" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#e2e9de]/50">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="text-center">
            <p className="eyebrow">How it works</p>
            <h2 className="mt-3 font-display text-4xl tracking-[-0.04em] sm:text-5xl">
              Three steps. That&apos;s it.
            </h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="rounded-[1.5rem] bg-white p-7 shadow-[0_8px_30px_rgba(19,36,31,0.04)]"
              >
                <p className="font-display text-6xl text-[#d9b15d]/30">
                  {item.step}
                </p>
                <h3 className="mt-2 font-display text-2xl tracking-[-0.02em]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-[#53635d]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Select your man preview */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Select your man</p>
            <h2 className="mt-3 font-display text-4xl tracking-[-0.04em] sm:text-5xl">
              Meet the crew.
            </h2>
          </div>
          <button
            onClick={() => onNavigate("men")}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#557b54] transition hover:gap-2.5 hover:text-[#13241f]"
          >
            See all workers <ArrowRight className="size-4" />
          </button>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="grid min-h-48 place-items-center rounded-[1.5rem] bg-white">
              <div className="size-8 animate-spin rounded-full border-2 border-[#557b54] border-t-transparent" />
            </div>
          ) : featured ? (
            <div className="mx-auto max-w-md">
              <WorkerCard worker={featured} onView={onView} />
            </div>
          ) : (
            <div className="rounded-[1.5rem] bg-white p-10 text-center text-[#53635d]">
              No workers available right now. Check back soon.
            </div>
          )}
        </div>
      </section>

      {/* Recruitment CTA */}
      <section className="bg-[#10201b] text-[#fcf8ed]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:px-6 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="eyebrow text-[#d9b15d]">Work with us</p>
            <h2 className="mt-3 font-display text-4xl tracking-[-0.04em] sm:text-5xl">
              Got hands and a work ethic?
            </h2>
            <p className="mt-3 max-w-xl text-lg leading-7 text-[#e2e9de]">
              We are always looking for reliable people. Apply once, set your
              availability, and pick up jobs on your schedule.
            </p>
          </div>
          <button
            onClick={() => onNavigate("work")}
            className="inline-flex items-center gap-2 rounded-full bg-[#d9b15d] px-7 py-4 text-base font-extrabold text-[#10201b] transition hover:-translate-y-0.5 hover:bg-[#eccb7d] active:scale-[0.97]"
          >
            Apply to join <ArrowRight className="size-5" />
          </button>
        </div>
      </section>
    </>
  );
}

/* ── Meet Our Men Section ─────────────────────────────────────── */

function MenSection({
  workers,
  loading,
  onNavigate,
  onView,
}: {
  workers: Worker[];
  loading: boolean;
  onNavigate: (s: Section) => void;
  onView: (w: Worker) => void;
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
      <button
        onClick={() => onNavigate("home")}
        className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-[#65756e] transition hover:text-[#13241f]"
      >
        <ArrowRight className="size-4 rotate-180" /> Back to home
      </button>
      <p className="eyebrow">Our team</p>
      <h1 className="mt-3 font-display text-5xl tracking-[-0.055em] sm:text-6xl">
        Meet Our Men
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-7 text-[#53635d]">
        Every worker is reviewed before they join. Browse profiles, check
        availability, and book the right person for the job.
      </p>

      {loading ? (
        <div className="mt-10 grid min-h-48 place-items-center rounded-[1.5rem] bg-white">
          <div className="size-8 animate-spin rounded-full border-2 border-[#557b54] border-t-transparent" />
        </div>
      ) : workers.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {workers.map((worker) => (
            <WorkerCard key={worker.id} worker={worker} onView={onView} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-[1.5rem] bg-white p-10 text-center text-[#53635d]">
          No workers available right now. Check back soon.
        </div>
      )}
    </section>
  );
}

/* ── Book Now Section ─────────────────────────────────────────── */

function BookSection({ workers }: { workers: Worker[] }) {
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const workerId = String(data.get("workerId") ?? "");
    const selectedWorker = workers.find((w) => w.id === workerId) ?? workers[0];

    if (!selectedWorker) {
      toast.error("No workers are available right now. Please try again later.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/workers/${selectedWorker.id}/request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: String(data.get("customerName") ?? ""),
          customerEmail: String(data.get("customerEmail") ?? ""),
          customerPhone: String(data.get("customerPhone") ?? ""),
          jobDescription: String(data.get("jobDescription") ?? ""),
          availabilityId: null,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error ?? "Could not submit your request.");
      }

      toast.success("Request sent — we'll follow up to confirm.");
      form.reset();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
      <p className="eyebrow">Book now</p>
      <h1 className="mt-3 font-display text-5xl tracking-[-0.055em] sm:text-6xl">
        Reserve your time.
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-7 text-[#53635d]">
        $100 covers four hours of labor. Tell us about the job and we&apos;ll
        follow up to confirm the details before anything is scheduled.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[340px_1fr]">
        {/* Pricing sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[1.8rem] bg-[#10201b] p-7 text-[#fcf8ed]">
            <p className="eyebrow text-[#d9b15d]">Flat rate</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-6xl tracking-[-0.04em]">
                $100
              </span>
              <span className="text-lg font-bold text-[#91a097]">
                / 4 hours
              </span>
            </div>
            <ul className="mt-6 space-y-3">
              {PRICING_INCLUDES.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[#e2e9de]">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#557b54]" />
                  <span className="text-sm leading-6">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-xl bg-[#0c1813] p-4 text-xs leading-5 text-[#91a097]">
              Labor only. Gas, materials, specialty tools &amp; supplies are
              extra and quoted before the job.
            </div>
          </div>
        </aside>

        {/* Booking form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[1.8rem] border border-[#13241f]/8 bg-white p-6 shadow-[0_8px_30px_rgba(19,36,31,0.04)] sm:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" htmlFor="customerName">
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#91a097]" />
                <input
                  id="customerName"
                  name="customerName"
                  required
                  minLength={2}
                  autoComplete="name"
                  placeholder="Your full name"
                  className="field-input pl-9"
                />
              </div>
            </Field>
            <Field label="Email address" htmlFor="customerEmail">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#91a097]" />
                <input
                  id="customerEmail"
                  name="customerEmail"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="field-input pl-9"
                />
              </div>
            </Field>
            <Field label="Phone number" htmlFor="customerPhone">
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#91a097]" />
                <input
                  id="customerPhone"
                  name="customerPhone"
                  type="tel"
                  required
                  minLength={7}
                  autoComplete="tel"
                  placeholder="(555) 555-5555"
                  className="field-input pl-9"
                />
              </div>
            </Field>
            <Field label="Service category" htmlFor="serviceCategory">
              <select
                id="serviceCategory"
                name="serviceCategory"
                required
                defaultValue=""
                className="field-input"
              >
                <option value="" disabled>
                  Select a category
                </option>
                {SERVICE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Preferred date / time" htmlFor="preferredDate">
              <div className="relative">
                <CalendarCheck className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#91a097]" />
                <input
                  id="preferredDate"
                  name="preferredDate"
                  placeholder="e.g. this weekend, June 14th"
                  className="field-input pl-9"
                />
              </div>
            </Field>
            <Field label="Location" htmlFor="location">
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#91a097]" />
                <input
                  id="location"
                  name="location"
                  placeholder="Address or neighborhood"
                  className="field-input pl-9"
                />
              </div>
            </Field>
          </div>

          {workers.length > 0 && (
            <Field
              label="Send this request to"
              htmlFor="workerId"
              className="mt-5"
            >
              <select
                id="workerId"
                name="workerId"
                defaultValue={workers[0]?.id ?? ""}
                className="field-input"
              >
                {workers.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} (Age {w.age})
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Describe your job" htmlFor="jobDescription" className="mt-5">
            <textarea
              id="jobDescription"
              name="jobDescription"
              required
              minLength={12}
              rows={5}
              placeholder="The more detail, the faster we can confirm."
              className="field-input resize-y py-3"
            />
          </Field>

          <div className="mt-7 flex flex-col gap-4 border-t border-[#13241f]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-[#65756e]">
              All requests are reviewed before confirmation. We may decline jobs
              that don&apos;t fit.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#d9b15d] px-6 py-3.5 font-extrabold text-[#10201b] transition hover:-translate-y-0.5 hover:bg-[#eccb7d] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Sending
                </>
              ) : (
                "Send request"
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

/* ── Work With Us Section ─────────────────────────────────────── */

function WorkSection() {
  const [submitting, setSubmitting] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    if (skills.length === 0) {
      toast.error("Select at least one skill you can offer.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: String(data.get("fullName") ?? ""),
          email: String(data.get("email") ?? ""),
          phone: String(data.get("phone") ?? ""),
          availability: String(data.get("availability") ?? ""),
          serviceCategories: skills,
          bio: String(data.get("bio") ?? ""),
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error ?? "Could not submit your application.");
      }

      toast.success("Application received — we'll be in touch.");
      form.reset();
      setSkills([]);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your application. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Left: mission + process */}
        <div>
          <p className="eyebrow">Work with us</p>
          <h1 className="mt-3 font-display text-5xl tracking-[-0.055em] sm:text-6xl">
            Earn on your terms.
          </h1>
          <p className="mt-4 max-w-md text-lg leading-7 text-[#53635d]">
            The $100 Man connects reliable workers with people who need honest
            labor done right. Flat rates, clear expectations, no commission
            taken from your pay.
          </p>

          <div className="mt-8 space-y-5">
            {[
              {
                n: "1",
                t: "Apply once",
                d: "Tell us who you are and what you can do.",
              },
              {
                n: "2",
                t: "Get vetted",
                d: "We review every application before approving workers.",
              },
              {
                n: "3",
                t: "Pick up jobs",
                d: "Set your availability and accept the work that fits.",
              },
            ].map((item) => (
              <div key={item.n} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#d9b15d] font-extrabold text-[#10201b]">
                  {item.n}
                </span>
                <div>
                  <h3 className="font-display text-xl tracking-[-0.02em]">
                    {item.t}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[#53635d]">
                    {item.d}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: application form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[1.8rem] border border-[#13241f]/8 bg-white p-6 shadow-[0_8px_30px_rgba(19,36,31,0.04)] sm:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" htmlFor="fullName">
              <input
                id="fullName"
                name="fullName"
                required
                minLength={2}
                autoComplete="name"
                placeholder="Your full name"
                className="field-input"
              />
            </Field>
            <Field label="Email address" htmlFor="email">
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="field-input"
              />
            </Field>
            <Field label="Phone number" htmlFor="phone">
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                minLength={7}
                autoComplete="tel"
                placeholder="(555) 555-5555"
                className="field-input"
              />
            </Field>
            <Field label="Availability" htmlFor="availability">
              <input
                id="availability"
                name="availability"
                required
                minLength={2}
                placeholder="e.g. Weekdays, weekends, evenings"
                className="field-input"
              />
            </Field>
          </div>

          <div className="mt-5">
            <span className="mb-2 block text-sm font-extrabold text-[#263932]">
              Skills you can offer
            </span>
            <div className="flex flex-wrap gap-2">
              {SKILL_CATEGORIES.map((skill) => {
                const active = skills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`rounded-full px-3.5 py-2 text-sm font-bold transition ${
                      active
                        ? "bg-[#557b54] text-[#fcf8ed]"
                        : "bg-[#e2e9de] text-[#365d3a] hover:bg-[#d0dccb]"
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          <Field label="Short introduction" htmlFor="bio" className="mt-5">
            <textarea
              id="bio"
              name="bio"
              required
              minLength={12}
              rows={4}
              placeholder="Tell us about your experience and why you'd be a good fit."
              className="field-input resize-y py-3"
            />
          </Field>

          <button
            type="submit"
            disabled={submitting}
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10201b] px-6 py-4 font-extrabold text-[#fcf8ed] transition hover:-translate-y-0.5 hover:bg-[#1d352d] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Submitting
              </>
            ) : (
              "Submit application"
            )}
          </button>
        </form>
      </div>
    </section>
  );
}

/* ── Footer ───────────────────────────────────────────────────── */

function Footer({ onNavigate }: { onNavigate: (s: Section) => void }) {
  return (
    <footer className="mt-auto border-t border-[#13241f]/10 bg-[#f0ede4]">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <button
              onClick={() => onNavigate("home")}
              className="inline-flex items-center gap-2 font-display text-2xl tracking-[-0.04em] text-[#13241f]"
            >
              <span className="grid size-8 place-items-center rounded-full bg-[#d9b15d] text-[#10201b]">
                $
              </span>
              The $100 Man
            </button>
            <p className="mt-4 max-w-sm text-sm leading-6 text-[#53635d]">
              One worker. Four hours. One hundred dollars. Reliable help for
              everyday practical tasks.
            </p>
            <p className="mt-4 rounded-lg bg-[#e2e9de]/60 px-3 py-2 text-xs font-semibold leading-5 text-[#53635d]">
              $100 = labor hours only. Extra costs like gas, materials, or tools
              are quoted separately and covered by the customer.
            </p>
          </div>

          <div>
            <p className="eyebrow">Explore</p>
            <ul className="mt-4 space-y-2.5">
              {[
                { id: "home" as const, label: "Home" },
                { id: "men" as const, label: "Meet Our Men" },
                { id: "book" as const, label: "Book Now" },
                { id: "work" as const, label: "Work With Us" },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => onNavigate(item.id)}
                    className="text-sm font-bold text-[#53635d] transition hover:text-[#13241f]"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow">Services</p>
            <ul className="mt-4 space-y-2.5">
              {SERVICES.slice(0, 5).map((s) => (
                <li key={s.title}>
                  <button
                    onClick={() => onNavigate("book")}
                    className="text-sm font-bold text-[#53635d] transition hover:text-[#13241f]"
                  >
                    {s.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#13241f]/10 pt-6">
          <p className="text-xs leading-5 text-[#91a097]">
            © {new Date().getFullYear()} The $100 Man. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ── Shared field wrapper ─────────────────────────────────────── */

function Field({
  label,
  htmlFor,
  className = "",
  children,
}: {
  label: string;
  htmlFor: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className={`block ${className}`}>
      <span className="mb-2 block text-sm font-extrabold text-[#263932]">
        {label}
      </span>
      {children}
    </label>
  );
}
