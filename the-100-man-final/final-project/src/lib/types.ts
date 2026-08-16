// Shared types for The $100 Man frontend.
// These mirror the Prisma models but are plain types so they can be used
// safely in client components without importing @prisma/client.

export type WorkerAvailability = {
  id: string
  workerId: string
  startTime: string
  isBooked: boolean
}

export type Worker = {
  id: string
  name: string
  age: number
  experience: string
  bio: string | null
  skills: string
  headshotUrl: string | null
  isActive: boolean
  availability: WorkerAvailability[]
}

export type Section = "home" | "men" | "book" | "work"

export const SERVICE_CATEGORIES = [
  { value: "moving", label: "Moving & Lifting" },
  { value: "cleaning", label: "Cleaning" },
  { value: "yard_work", label: "Yard Work" },
  { value: "handyman", label: "Handyman Help" },
  { value: "warehouse", label: "Warehouse Work" },
  { value: "office", label: "Office Work" },
  { value: "driving", label: "Driving" },
  { value: "errands", label: "Errands & Delivery" },
  { value: "organizing", label: "Organizing" },
  { value: "other", label: "Other — describe it" },
] as const

export const SKILL_CATEGORIES = [
  "Moving & Lifting",
  "Cleaning",
  "Yard Work",
  "Handyman Help",
  "Warehouse Work",
  "Office Work",
  "Driving",
  "Forklift Certified",
  "General Labor",
] as const
