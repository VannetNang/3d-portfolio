export const SKILL_CATEGORIES = [
  {
    id: "frontend",
    title: "Frontend",
    accent: "var(--color-sun)",
    skills: [
      { name: "TypeScript", icon: "typescript", level: 85 },
      { name: "React", icon: "react", level: 85 },
      { name: "Next.js", icon: "nextjs", level: 85 },
      { name: "SvelteKit", icon: "sveltekit", level: 80 },
      { name: "Vue 3", icon: "vue", level: 80 },
      { name: "UX / UI", icon: "uxui", level: 80 },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    accent: "var(--color-ruri)",
    skills: [
      { name: "Express.js", icon: "express", level: 80 },
      { name: "Laravel", icon: "laravel", level: 80 },
      { name: "FastAPI", icon: "fastapi", level: 80 },
      { name: "REST API", icon: "restapi", level: 90 },
      { name: "WebSocket", icon: "websocket", level: 80 },
    ],
  },
  {
    id: "database",
    title: "Database",
    accent: "var(--color-tokiwa)",
    skills: [
      { name: "MySQL", icon: "mysql", level: 80 },
      { name: "MongoDB", icon: "mongodb", level: 80 },
      { name: "PostgreSQL", icon: "postgresql", level: 80 },
      { name: "Neon", icon: "neon", level: 80 },
      { name: "Supabase", icon: "supabase", level: 70 },
    ],
  },
  {
    id: "tools",
    title: "Deployment",
    accent: "var(--color-yamabuki)",
    skills: [
      { name: "Git / GitHub", icon: "github", level: 85 },
      { name: "Vercel", icon: "vercel", level: 80 },
      { name: "Render", icon: "render", level: 80 },
      { name: "Cloudflare", icon: "cloudflare", level: 70 },
      { name: "AI Agents", icon: "ai", level: 80 },
    ],
  },
];
