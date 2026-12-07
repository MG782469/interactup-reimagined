import type { Goal, Programme } from "@/content/schema";

export const GOAL_LABEL: Record<Goal, string> = {
  speaking: "Speaking",
  wellness: "Wellness",
  skills: "Skills",
  career: "Career",
  startup: "Startups",
  networking: "Networking",
  creative: "Creative",
  "social-impact": "Social impact",
  "college-trip": "College programmes",
};

export const whoText = (p: Programme) =>
  p.entry === "cohort"
    ? `Booked by colleges${p.minCohort ? ` (${p.minCohort}+ students)` : ""}`
    : p.onlyFor === "mba-ca"
      ? "MBA and CA students and professionals"
      : p.onlyFor === "working"
        ? "Working professionals"
        : "Join individually";

export const CADENCE: Record<Programme["cadence"], string> = {
  weekly: "Weekly",
  "bi-weekly": "Every two weeks",
  weekends: "Weekends",
  monthly: "Monthly",
  "multi-day": "Multi-day programme",
  "self-paced": "Self-paced",
  "project-based": "Project-based",
  "not-stated": "Schedule not published",
};
