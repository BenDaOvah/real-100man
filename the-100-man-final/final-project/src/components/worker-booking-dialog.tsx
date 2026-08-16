"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  isToday,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Phone,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { Worker, WorkerAvailability } from "@/lib/types";

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

type SlotState = "available" | "booked" | "past" | "empty";

function slotForDate(
  date: Date,
  availability: WorkerAvailability[],
): WorkerAvailability | undefined {
  return availability.find((a) => isSameDay(new Date(a.startTime), date));
}

function dayState(
  date: Date,
  month: Date,
  availability: WorkerAvailability[],
): SlotState {
  if (!isSameMonth(date, month)) return "empty";
  const today = startOfDay(new Date());
  if (isBefore(date, today)) return "past";
  const slot = slotForDate(date, availability);
  if (!slot) return "empty";
  return slot.isBooked ? "booked" : "available";
}

export function WorkerBookingDialog({
  worker,
  open,
  onOpenChange,
}: {
  worker: Worker | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<WorkerAvailability | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  const days = useMemo(() => {
    if (!worker) return [];
    const start = startOfWeek(month, { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [month, worker]);

  function reset() {
    setSelectedSlot(null);
    setSubmitting(false);
  }

  function handleOpenChange(next: boolean) {
    if (!next) reset();
    onOpenChange(next);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!worker || !selectedSlot) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);

    try {
      const res = await fetch(
        `/api/workers/${worker.id}/request`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: String(data.get("customerName") ?? ""),
            customerEmail: String(data.get("customerEmail") ?? ""),
            customerPhone: String(data.get("customerPhone") ?? ""),
            jobDescription: String(data.get("jobDescription") ?? ""),
            availabilityId: selectedSlot.id,
          }),
        },
      );

      const payload = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(payload.error ?? "Could not submit your request.");
      }

      toast.success("Request sent — we'll follow up to confirm.");
      handleOpenChange(false);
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

  if (!worker) return null;

  const skills = worker.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const bullets = worker.experience
    .split(".")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const availableCount = worker.availability.filter((a) => !a.isBooked).length;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[92vh] w-[95vw] max-w-3xl overflow-hidden rounded-[1.8rem] border-[#13241f]/10 bg-white p-0 sm:max-w-4xl">
        <DialogTitle className="sr-only">Book {worker.name}</DialogTitle>
        <DialogDescription className="sr-only">
          View {worker.name}&apos;s profile, pick an available date, and submit
          a job request for review.
        </DialogDescription>

        <div className="scroll-area max-h-[92vh] overflow-y-auto">
          {/* Profile header */}
          <div className="bg-[#10201b] px-6 py-7 text-[#fcf8ed] sm:px-8">
            <div className="flex items-start gap-4">
              {worker.headshotUrl ? (
                <img
                  src={worker.headshotUrl}
                  alt={`${worker.name} headshot`}
                  className="size-16 shrink-0 rounded-full object-cover ring-2 ring-[#d9b15d]/40 sm:size-20"
                />
              ) : (
                <div className="grid size-16 shrink-0 place-items-center rounded-full bg-[#d9b15d] text-xl font-extrabold text-[#10201b] ring-2 ring-[#d9b15d]/40 sm:size-20 sm:text-2xl">
                  {initials(worker.name)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-3xl tracking-[-0.03em] sm:text-4xl">
                  {worker.name}
                </h2>
                <p className="mt-1 text-sm font-semibold text-[#d9b15d]">
                  Age {worker.age} · {availableCount}{" "}
                  {availableCount === 1 ? "day" : "days"} available
                </p>
                {worker.bio && (
                  <p className="mt-3 text-sm leading-7 text-[#e2e9de]">
                    {worker.bio}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-8 px-6 py-7 sm:px-8 lg:grid-cols-2">
            {/* Left: experience + skills */}
            <div>
              <p className="eyebrow">Experience</p>
              <ul className="mt-4 space-y-2.5">
                {bullets.map((bullet, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm leading-6 text-[#53635d]"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#557b54]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <p className="eyebrow mt-7">Skills</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-[#e2e9de] px-2.5 py-1 text-xs font-bold text-[#365d3a]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: calendar */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <p className="eyebrow flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" /> Availability
                </p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setMonth((m) => subMonths(m, 1))}
                    className="grid size-8 place-items-center rounded-full text-[#53635d] transition hover:bg-[#f0ede4]"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <span className="min-w-[8.5rem] text-center text-sm font-bold text-[#13241f]">
                    {format(month, "MMMM yyyy")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMonth((m) => addMonths(m, 1))}
                    className="grid size-8 place-items-center rounded-full text-[#53635d] transition hover:bg-[#f0ede4]"
                    aria-label="Next month"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>

              {/* Calendar legend */}
              <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#53635d]">
                <span className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full bg-[#557b54]" /> Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full bg-[#10201b]" /> Selected
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full bg-[#c0392b]" /> Booked
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-3 rounded-full bg-[#91a097]/40" /> Past
                </span>
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-1">
                {WEEKDAYS.map((d) => (
                  <div
                    key={d}
                    className="py-1 text-center text-xs font-bold text-[#91a097]"
                  >
                    {d}
                  </div>
                ))}
                {days.map((date) => {
                  const state = dayState(date, month, worker.availability);
                  const isSelected =
                    selectedSlot &&
                    isSameDay(new Date(selectedSlot.startTime), date);
                  const disabled =
                    state === "past" ||
                    state === "booked" ||
                    state === "empty";

                  return (
                    <button
                      key={date.toISOString()}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        const slot = slotForDate(date, worker.availability);
                        if (slot) setSelectedSlot(slot);
                      }}
                      className={`relative aspect-square rounded-lg text-sm font-bold transition ${
                        isSelected
                          ? "bg-[#10201b] text-[#fcf8ed]"
                          : state === "available"
                            ? "bg-[#557b54]/15 text-[#365d3a] hover:bg-[#557b54]/30"
                            : state === "booked"
                              ? "bg-[#c0392b]/10 text-[#c0392b]/50 line-through"
                              : state === "past"
                                ? "bg-[#91a097]/10 text-[#91a097]/50"
                                : "text-[#91a097]/30"
                      } ${disabled ? "cursor-default" : "cursor-pointer"}`}
                      aria-label={format(date, "EEEE, MMMM d, yyyy")}
                    >
                      {format(date, "d")}
                      {isToday(date) && !isSelected && (
                        <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-[#d9b15d]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedSlot && (
                <div className="mt-4 rounded-xl bg-[#e2e9de]/60 px-4 py-3 text-sm font-bold text-[#365d3a]">
                  Selected:{" "}
                  {format(new Date(selectedSlot.startTime), "EEEE, MMMM d")} at{" "}
                  {format(new Date(selectedSlot.startTime), "h:mm a")}
                </div>
              )}
            </div>
          </div>

          {/* Job request form */}
          {selectedSlot && (
            <form
              onSubmit={handleSubmit}
              className="border-t border-[#13241f]/10 bg-[#f7f4ec] px-6 py-7 sm:px-8"
            >
              <p className="eyebrow">Request this slot</p>
              <h3 className="mt-2 font-display text-2xl tracking-[-0.02em] text-[#13241f]">
                Tell us about the job
              </h3>
              <p className="mt-1 text-sm text-[#53635d]">
                We&apos;ll review the details and follow up to confirm before
                anything is scheduled.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-extrabold text-[#263932]">
                    Full name
                  </span>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#91a097]" />
                    <input
                      name="customerName"
                      required
                      minLength={2}
                      autoComplete="name"
                      placeholder="Your full name"
                      className="field-input pl-9"
                    />
                  </div>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-extrabold text-[#263932]">
                    Email address
                  </span>
                  <input
                    name="customerEmail"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="field-input"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-extrabold text-[#263932]">
                    Phone number
                  </span>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#91a097]" />
                    <input
                      name="customerPhone"
                      type="tel"
                      required
                      minLength={7}
                      autoComplete="tel"
                      placeholder="(555) 555-5555"
                      className="field-input pl-9"
                    />
                  </div>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-extrabold text-[#263932]">
                    Location
                  </span>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#91a097]" />
                    <input
                      name="location"
                      placeholder="Address or neighborhood"
                      className="field-input pl-9"
                    />
                  </div>
                </label>
              </div>

              <label className="mt-4 block">
                <span className="mb-2 block text-sm font-extrabold text-[#263932]">
                  Describe your job
                </span>
                <textarea
                  name="jobDescription"
                  required
                  minLength={12}
                  rows={4}
                  placeholder="The more detail, the faster we can confirm."
                  className="field-input resize-y py-3"
                />
              </label>

              <div className="mt-6 flex flex-col gap-4 border-t border-[#13241f]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-5 text-[#65756e]">
                  All requests are reviewed before confirmation. We may decline
                  jobs that don&apos;t fit.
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
                    <>
                      Send request <ArrowRight className="size-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Close button (mobile-friendly, top-right of scroll area) */}
          <button
            type="button"
            onClick={() => handleOpenChange(false)}
            className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-white/10 text-[#fcf8ed] transition hover:bg-white/20"
            aria-label="Close dialog"
          >
            <X className="size-5" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
