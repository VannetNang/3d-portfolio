import { Hammer, Layers, Gauge } from "lucide-react";

export const STATS = [
  {
    key: "years",
    prefix: "",
    value: 1,
    pad: 2,
    suffix: "+",
    icon: Hammer,
    tags: ["React", "Node.js", "Tailwind"],
  },
  {
    key: "projects",
    prefix: "",
    value: 8,
    pad: 2,
    suffix: "+",
    icon: Layers,
    tags: ["REST APIs", "PostgreSQL", "Auth"],
  },
  {
    key: "latency",
    prefix: "< ",
    value: 100,
    pad: 1,
    suffix: "ms",
    icon: Gauge,
    tags: ["Caching", "Indexing", "Profiling"],
  },
];
