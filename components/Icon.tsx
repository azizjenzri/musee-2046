import {
  Atom, Building2, CircleDot, Cpu, Croissant, Dna, Droplets, Fish, FlaskConical, Footprints, Globe, Grid3x3, Hand,
  HeartPulse, Hourglass, Leaf, Library, MessagesSquare, Orbit, Puzzle, Rocket, Satellite, ShieldAlert, ShieldCheck,
  Sparkles, Sun, Syringe, Telescope, Users, Waves, Wrench, Zap, AudioLines, type LucideIcon,
} from "lucide-react";

/** Icons usable for exhibits and rooms (also the allowed values for AI proposals). */
export const ICONS = {
  dna: Dna, syringe: Syringe, "shield-check": ShieldCheck, "heart-pulse": HeartPulse, "audio-lines": AudioLines,
  atom: Atom, satellite: Satellite, waves: Waves, "circle-dot": CircleDot, telescope: Telescope, rocket: Rocket,
  orbit: Orbit, globe: Globe, sun: Sun, building: Building2, zap: Zap, fish: Fish, grid: Grid3x3, puzzle: Puzzle,
  messages: MessagesSquare, hand: Hand, "shield-alert": ShieldAlert, cpu: Cpu, wrench: Wrench, library: Library,
  droplets: Droplets, footprints: Footprints, croissant: Croissant, hourglass: Hourglass, leaf: Leaf, users: Users,
  flask: FlaskConical, sparkles: Sparkles,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 20, strokeWidth = 1.75, className }: { name: string; size?: number; strokeWidth?: number; className?: string }) {
  const C = ICONS[name as IconName] ?? Sparkles;
  return <C size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
