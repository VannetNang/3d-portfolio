/* Featured projects.
   - `title`, `tech` and `github` are the same in every language.
   - `kind`, `description`, `features` are the English source of truth: the locale
     files (projects.items.<key>.*) translate them for Khmer / Japanese.
   - `image`: put screenshots in public/images/projects/ (16:10 looks best; a taller
     full-page screenshot will slowly scroll on hover). If a file is missing, the
     laptop shows a neat placeholder instead of a broken image.
   - `accent`: one palette colour per project (tints, dots, index number). */
export const PROJECTS = [
  {
    key: "onlineShopping",
    title: "Online Shopping System",
    kind: "Full-Stack MERN E-Commerce App",
    description:
      "A robust MERN stack application with an admin dashboard for inventory management and a friendly storefront for browsing, cart management, Stripe checkout and order tracking.",
    features: [
      "JWT auth & bcrypt security",
      "Cart & Stripe checkout integration",
      "Image upload via Cloudinary & Multer",
      "Role-based admin dashboard (CRUD)",
    ],
    tech: [
      "React.js",
      "Vite",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Mongoose",
      "Stripe",
      "Cloudinary",
    ],
    github: "https://github.com/VannetNang/online-shopping.git",
    image: "/images/projects/online-shopping.png",
    accent: "var(--color-sun)",
  },
  {
    key: "courseManagement",
    title: "Course Management System",
    kind: "CMS Backend API",
    description:
      "A decoupled, high-performance backend REST API for managing courses, student enrollments, lessons, sales analytics and secure Bakong payments. Built in collaboration with a frontend partner.",
    features: [
      "JWT-based route protection",
      "Course & lesson CRUD",
      "Student progress tracking",
      "Sales reporting endpoints",
      "Interactive Swagger docs (/api-docs)",
    ],
    tech: [
      "TypeScript",
      "Node.js",
      "Express.js",
      "PostgreSQL",
      "Prisma ORM",
      "Redis",
      "Cloudinary",
      "Bakong Payment",
    ],
    github: "https://github.com/VannetNang/course-management-system.git",
    image: "/images/projects/course-management.png",
    accent: "var(--color-ruri)",
  },
  {
    key: "posSystem",
    title: "POS System Backend",
    kind: "Laravel API & KHQR Engine",
    description:
      "A robust Laravel backend API handling inventory CRUD, stateful authentication, cross-device cart logic, automated pricing and native Bakong KHQR payments, paired with an admin dashboard.",
    features: [
      "Stateful Sanctum authentication",
      "Backend-driven cart engine",
      "Automated order calculations",
      "Native Bakong KHQR payment generation",
      "Clean service-class architecture",
    ],
    tech: [
      "Laravel 12",
      "Laravel Sanctum",
      "Bakong KHQR SDK",
      "SQLite / PostgreSQL",
      "Tailwind CSS (Admin)",
    ],
    github: "https://github.com/VannetNang/pos-system.git",
    image: "/images/projects/pos-system.png",
    accent: "var(--color-tokiwa)",
  },
];
