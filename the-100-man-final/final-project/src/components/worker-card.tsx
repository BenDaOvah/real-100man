"use client";

import { ArrowRight, CalendarDays, CheckCircle2 } from "lucide-react";
import type { Worker } from "@/lib/types";

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function experienceBullets(experience: string): string[] {
  return experience
    .split(".")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function WorkerCard({
  worker,
  onView,
}: {
  worker: Worker;
  onView: (worker: Worker) => void;
}) {
  const skills = worker.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const bullets = experienceBullets(worker.experience);
  const availableCount = worker.availability.filter((a) => !a.isBooked).length;

  return (
    <article className="flex flex-col rounded-[1.5rem] border border-[#13241f]/8 bg-white p-6 shadow-[0_8px_30px_rgba(19,36,31,0.04)] transition hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(19,36,31,0.09)]">
      <div className="flex items-center gap-4">
        {worker.headshotUrl ? (
          <img
            src={worker.headshotUrl}
            alt={`${worker.name} headshot`}
            className="size-16 shrink-0 rounded-full object-cover ring-2 ring-[#e2e9de]"
          />
        ) : (
          <div className="grid size-16 shrink-0 place-items-center rounded-full bg-[#d9b15d] text-xl font-extrabold text-[#10201b] ring-2 ring-[#e2e9de]">
            {initials(worker.name)}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="truncate font-display text-2xl tracking-[-0.02em] text-[#13241f]">
            {worker.name}
          </h3>
          <p className="mt-0.5 text-sm font-semibold text-[#53635d]">
            Age {worker.age}
          </p>
        </div>
      </div>

      <ul className="mt-5 space-y-2">
        {bullets.slice(0, 3).map((bullet, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-sm leading-6 text-[#53635d]"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#557b54]" />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {skills.slice(0, 6).map((skill) => (
          <span
            key={skill}
            className="rounded-full bg-[#e2e9de] px-2.5 py-1 text-xs font-bold text-[#365d3a]"
          >
            {skill}
          </span>
        ))}
        {skills.length > 6 && (
          <span className="rounded-full bg-[#f0ede4] px-2.5 py-1 text-xs font-bold text-[#53635d]">
            +{skills.length - 6}
          </span>
        )}
      </div>

      <div className="mt-5 flex items-center gap-2 text-sm font-bold text-[#557b54]">
        <CalendarDays className="size-4" />
        {availableCount} {availableCount === 1 ? "day" : "days"} available
      </div>

      <button
        onClick={() => onView(worker)}
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#10201b] px-5 py-3 text-sm font-extrabold text-[#fcf8ed] transition hover:-translate-y-0.5 hover:bg-[#1d352d] active:scale-[0.97]"
      >
        View availability &amp; book
        <ArrowRight className="size-4" />
      </button>
    </article>
  );
}
