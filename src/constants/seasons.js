import { Flower2, Sun, Leaf, Snowflake } from "lucide-react";

// Order = order of the buttons in the season switcher
export const SEASONS = [
  { key: "spring", icon: Flower2, label: "Spring" },
  { key: "summer", icon: Sun, label: "Summer" },
  { key: "autumn", icon: Leaf, label: "Autumn" },
  { key: "winter", icon: Snowflake, label: "Winter" },
];

export const DEFAULT_SEASON = "spring"; // sakura fits the Japanese-agency look

/*  Particle settings per season
    shape  : sprite drawn on a canvas (petal | glow | leaf | flake)
    size   : world-unit size (scales with camera distance)
    fall   : units/sec downward (negative = rises)
    drift  : constant wind along +x
    sway   : side-to-side wobble amount
    swayHz : [min, max] wobble speed range                                  */
export const PARTICLES = {
  spring: {
    shape: "petal",
    count: 90,
    size: 0.34,
    colors: ["#f7b6c8", "#fbd3df", "#f3a1b8"],
    fall: 0.35,
    drift: 0.25,
    sway: 0.5,
    swayHz: [0.6, 1.4],
  },
  summer: {
    shape: "glow",
    count: 70,
    size: 0.22,
    colors: ["#ffd36b", "#ffe9a8", "#ffbf47"],
    fall: -0.07,
    drift: 0.06,
    sway: 0.35,
    swayHz: [0.3, 0.8],
  },
  autumn: {
    shape: "leaf",
    count: 70,
    size: 0.34,
    colors: ["#d9622b", "#e8a33d", "#b5452a", "#c98a2b"],
    fall: 0.55,
    drift: 0.35,
    sway: 0.9,
    swayHz: [0.8, 1.8],
  },
  winter: {
    shape: "flake",
    count: 140,
    size: 0.2,
    // soft blue-greys: pure white would vanish on the off-white paper
    colors: ["#bcd0e6", "#d3e0ee", "#a9bfd8"],
    fall: 0.3,
    drift: 0.1,
    sway: 0.35,
    swayHz: [0.4, 1.0],
  },
};
