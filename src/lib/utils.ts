import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .slice(0, 80);
}

export function formatNumber(num: number | null | undefined): string {
  if (num == null) return "0";
  if (num < 1000) return num.toString();
  if (num < 1_000_000) return (num / 1000).toFixed(num < 10_000 ? 1 : 0) + "K";
  if (num < 1_000_000_000)
    return (num / 1_000_000).toFixed(num < 10_000_000 ? 1 : 0) + "M";
  return (num / 1_000_000_000).toFixed(1) + "B";
}

export function timeAgo(date: Date | string): string {
  const d = new Date(date);
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(days / 365);
  return `${years}y ago`;
}

export function sanitizeUsername(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
}

export function makeSlug(title: string): string {
  const base = slugify(title) || "post";
  const rand = Math.random().toString(36).slice(2, 8);
  return `${base}-${rand}`;
}
