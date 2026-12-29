// ============================================================
// MASTERMOH0 3D WORLD — REAL GITHUB REPOS, CITIES & LANDMARKS
// ============================================================

export const CITIES = [
  {
    id: 'hub',
    name: 'Moh Square',
    subtitle: 'Capital Hub · Muhammad Al-Amin Ibrahim',
    color: '#d5ef86',
    x: 0,
    z: 0,
    spawn: { x: 0, z: 10, heading: Math.PI },
    easterEgg: 'Strike Bowling Alley & Jump Ramp',
    description: 'Central capital hub linking all 5 project cities, complete with tech totems and a Bruno-Simon-style bowling ramp.',
  },
  {
    id: 'schoolama',
    name: 'Schoolama Campus',
    subtitle: 'Full-Stack School Management System',
    color: '#e07a5f',
    x: 0,
    z: -74,
    spawn: { x: 0, z: -64, heading: Math.PI },
    easterEgg: 'Campus Soccer Goal Challenge',
    description: 'Next.js 14 + PostgreSQL + Prisma (23 models) + NextAuth OTP + Stripe + Cloudinary school operations platform.',
  },
  {
    id: 'feedback',
    name: 'Feedback Engine Lab',
    subtitle: 'AI Socratic Programming Tutor & RAG',
    color: '#38bdf8',
    x: 72,
    z: -48,
    spawn: { x: 58, z: -41, heading: Math.PI * 0.7 },
    easterEgg: 'Cyber Overclock Speed-Gate Ring',
    description: 'React 19 + Monaco Editor + Express 5 + MongoDB Atlas RAG + Groq LLaMA 3 + Piston sandboxed code execution.',
  },
  {
    id: 'mohstudios',
    name: 'Moh Studios Town',
    subtitle: 'Founder-Led Web & Motion Studio',
    color: '#a3e635',
    x: 76,
    z: 22,
    spawn: { x: 65, z: 22, heading: Math.PI / 2 },
    easterEgg: 'Smashable Brand Block Pyramid',
    description: 'Abuja & worldwide creative development agency featuring live client redesigns for Adron Homes, ORÍKÌ & Rubitec Solar.',
  },
  {
    id: 'bmo',
    name: 'BMO Reserve District',
    subtitle: 'Real-Time Offline-First Budgeting App',
    color: '#f4c150',
    x: 42,
    z: 74,
    spawn: { x: 36, z: 65, heading: 0.48 },
    easterEgg: 'Golden Coin Drift Run (8 Coins)',
    description: 'YNAB-inspired zero-based budget engine powered by Next.js 14, Prisma, Socket.io real-time sync & Dexie.js IndexedDB offline storage.',
  },
  {
    id: 'near',
    name: 'Near Studio Lot',
    subtitle: 'Native Offline Android Teleprompter',
    color: '#f59e0b',
    x: -74,
    z: 8,
    spawn: { x: -64, z: 8, heading: -Math.PI / 2 },
    easterEgg: 'Director Stunt Jump & Action Flash',
    description: 'Native Java Android 8.0+ Material 3 camera & floating translucent script reader built for creators, 100% offline.',
  },
];

export const LANDMARKS = [
  // ==========================================================
  // MOH SQUARE (CAPITAL HUB)
  // ==========================================================
  {
    id: 'hub-profile',
    cityId: 'hub',
    kicker: 'CAPITAL HUB · @MASTERMOH0',
    title: 'Muhammad Al-Amin Ibrahim',
    shortTitle: 'Developer HQ & Resume',
    x: -11,
    z: 4,
    radius: 5.5,
    color: '#d5ef86',
    camOffset: { x: -6, y: 7, z: 10 },
    tech: ['TypeScript', 'Next.js 14', 'React 19', 'Node / Express', 'PostgreSQL & Prisma', 'MongoDB', 'Java Android', 'Three.js'],
    lead: 'IT Graduate (Middlesex University Mauritius) with a 2-year Software Engineering Diploma from NIIT Nigeria. I design and ship complete full-stack web apps, AI pipelines, Android tools, and high-craft interactive experiences.',
    tabs: [
      {
        label: 'Overview',
        code: `<span class="hl">developer</span> = {\n  handle: "@Mastermoh0",\n  base: "Abuja, Nigeria · Global Remote",\n  education: ["BSc IT · Middlesex Univ. Mauritius", "2-Yr SE Diploma · NIIT Nigeria"],\n  focus: ["Full-Stack Systems", "AI / RAG Apps", "Creative WebGL & Motion"],\n  status: "Open for Software Engineering Roles & Agency Projects"\n}`,
      },
      {
        label: 'Controls & Secrets',
        code: `<span class="hl">SUV Easter Eggs:</span>\n  [Shift] → Nitro Exhaust Flame Boost\n  [F]     → Hydraulic Bunny-Hop Jump\n  [Space] → Handbrake Drift + Skid Marks\n  [H]     → Dual-Tone Luxury SUV Horn\n  [T]     → Cycle Auto / Day / Sunset / Night\n  [E / M] → Open Quick-Travel Atlas anytime`,
      },
    ],
    cards: [
      { title: '5 Drivable Project Cities', desc: 'Drive north to Schoolama, northeast to Feedback Engine Lab, east to Moh Studios, southeast to BMO Reserve, or west to Near Studio Lot.', dark: true },
      { title: '16 Achievements & Unlockable SUV Paints', desc: 'Sink with the fishes, race the 8-gate Island Circuit, plant 3D Whispers, bowl strikes, score a campus soccer goal, collect 8 BMO gold coins, and repaint your SUV live.' },
    ],
    links: [
      { label: 'GitHub (@Mastermoh0) ↗', href: 'https://github.com/Mastermoh0', primary: true },
      { label: 'LinkedIn ↗', href: 'https://www.linkedin.com/in/muhammad-ibrahim-083639260/' },
      { label: 'Email Me ↗', href: 'mailto:mkmdalamin2005@gmail.com' },
    ],
  },

  // ==========================================================
  // CITY 1: SCHOOLAMA CAMPUS
  // ==========================================================
  {
    id: 'schoolama-prisma',
    cityId: 'schoolama',
    kicker: 'SCHOOLAMA CAMPUS · DATABASE CORE',
    title: 'PostgreSQL & Prisma Data Vault',
    shortTitle: 'Prisma 23-Model Vault',
    x: -16,
    z: -80,
    radius: 5.5,
    color: '#e07a5f',
    camOffset: { x: -6, y: 8.5, z: 10 },
    tech: ['PostgreSQL', 'Prisma ORM', '23 Models', '7 Enums', 'Docker Compose', 'TypeScript'],
    lead: 'The relational backbone of Schoolama. Every school entity—from four distinct user roles to automated fee ledgers, exam question banks, and weekly timetables—is strictly typed and normalized in PostgreSQL.',
    tabs: [
      {
        label: 'Identity (5)',
        code: `<span class="hl">Identity & Auth Models:</span>\n• model Admin          (System administrators)\n• model Teacher        (Subjects, lessons, grading)\n• model Student        (Class, grade, submissions)\n• model Parent         (Guardian fee & progress links)\n• model OTP            (6-digit verification tokens)\n• enum  UserType       (ADMIN | TEACHER | STUDENT | PARENT)`,
      },
      {
        label: 'Academics (6)',
        code: `<span class="hl">Academic Operations:</span>\n• model Grade          (Academic year levels)\n• model Class          (Capacity + supervisor relation)\n• model Subject        (Multi-teacher M:N mapping)\n• model TimeSlot       (Period start/end windows)\n• model TimetableEntry (Day + Class + Teacher schedule)\n• enum  Day            (MONDAY .. FRIDAY)`,
      },
      {
        label: 'Exams (6)',
        code: `<span class="hl">Assessment Engine:</span>\n• model Exam                 (Scheduled tests)\n• model ExamQuestion         (Structured prompt bank)\n• model ExamSubmission       (Student attempt state)\n• model ExamAnswer           (Per-question graded response)\n• model Assignment + AssignmentSubmission\n• model Result               (Unified score ledger)`,
      },
      {
        label: 'Finance & Logs (6)',
        code: `<span class="hl">Billing & Audit Trail:</span>\n• model Fee            (FeeType + FeeStatus tracking)\n• model Payment        (PaymentStatus + Stripe ref)\n• model PaymentSession (Idempotent checkout state)\n• model Event          (Campus calendar)\n• model Announcement   (Class-targeted broadcasts)\n• model ActivityLog    (Full audit trail)`,
      },
    ],
    cards: [
      { title: 'Dockerized Local Database', desc: 'Includes docker-compose.yml to spin up PostgreSQL and run Prisma migrations in under 5 minutes.', dark: true },
    ],
    links: [
      { label: 'Inspect Schoolama Repo ↗', href: 'https://github.com/Mastermoh0/schoolama', primary: true },
      { label: 'View schema.prisma ↗', href: 'https://github.com/Mastermoh0/schoolama/blob/main/prisma/schema.prisma' },
    ],
  },
  {
    id: 'schoolama-auth',
    cityId: 'schoolama',
    kicker: 'SCHOOLAMA CAMPUS · SECURITY GATE',
    title: 'NextAuth + OTP Security Gate',
    shortTitle: 'NextAuth & OTP Gate',
    x: 0,
    z: -62,
    radius: 5.5,
    color: '#e07a5f',
    camOffset: { x: 7, y: 7.5, z: 9 },
    tech: ['NextAuth.js v4', 'Credentials + OTP', 'RBAC', 'Next.js 14 App Router', 'Nodemailer SMTP'],
    lead: 'Multi-role authentication architecture securing four completely separate user portals—Admin, Teacher, Student, and Parent—with Credentials sign-in, OTP verification, and server-side route guards.',
    tabs: [
      {
        label: 'Auth Flow',
        code: `<span class="hl">Sign-In & Role Resolution:</span>\n1. User submits credentials → NextAuth.js v4 provider\n2. OTP token verified against Prisma <span class="hl">model OTP</span>\n3. Session JWT embeds <span class="hl">UserType</span> role claim\n4. Middleware scopes routes to /admin, /teacher, /student, /parent\n5. Sensitive mutations append to <span class="hl">model ActivityLog</span>`,
      },
      {
        label: '4 Role Portals',
        code: `<span class="hl">Admin:</span>   Full CRUD, fee structure, timetable, announcements\n<span class="hl">Teacher:</span> Classes, exam questions, assignment grading\n<span class="hl">Student:</span> Live timetable, exam portal, results, events\n<span class="hl">Parent:</span>  Child attendance, grades & Stripe fee payment`,
      },
    ],
    cards: [
      { title: 'Zero Trust Server Actions', desc: 'Session claims are validated server-side before every Prisma read or mutation.' },
    ],
    links: [
      { label: 'Inspect Schoolama Repo ↗', href: 'https://github.com/Mastermoh0/schoolama', primary: true },
    ],
  },
  {
    id: 'schoolama-stripe',
    cityId: 'schoolama',
    kicker: 'SCHOOLAMA CAMPUS · TREASURY',
    title: 'Stripe Fee & Billing Exchange',
    shortTitle: 'Stripe Fee Billing',
    x: 16,
    z: -80,
    radius: 5.5,
    color: '#e07a5f',
    camOffset: { x: 7, y: 8, z: 10 },
    tech: ['Stripe Checkout', 'PaymentSession', 'Nodemailer SMTP', 'Webhooks', 'FeeStatus'],
    lead: 'End-to-end tuition and school fee collection built directly into parent and admin workflows, with idempotent PaymentSession records and automated SMTP email confirmations.',
    tabs: [
      {
        label: 'Checkout Pipeline',
        code: `<span class="hl">Fee Payment Lifecycle:</span>\nParent selects pending <span class="hl">Fee</span> (PENDING → PARTIAL → PAID)\n  ↓ Creates Stripe session & stores <span class="hl">PaymentSession</span>\n  ↓ Stripe verifies payment & records <span class="hl">Payment</span>\n  ↓ <span class="hl">Nodemailer</span> dispatches formatted receipt email`,
      },
    ],
    cards: [
      { title: 'Real Financial Auditability', desc: 'Every payment links back to Student, FeeType, and PaymentStatus enums in PostgreSQL.', dark: true },
    ],
    links: [
      { label: 'Inspect Schoolama Repo ↗', href: 'https://github.com/Mastermoh0/schoolama', primary: true },
    ],
  },
  {
    id: 'schoolama-exams',
    cityId: 'schoolama',
    kicker: 'SCHOOLAMA CAMPUS · ACADEMIC HALL',
    title: 'Exams, Timetable & Cloudinary Hall',
    shortTitle: 'Exams & Timetable Hall',
    x: 0,
    z: -94,
    radius: 5.8,
    color: '#e07a5f',
    camOffset: { x: 0, y: 9, z: 12 },
    tech: ['Next.js 14', 'Tailwind CSS', 'Cloudinary CDN', 'Timetable Engine', 'Exam Bank'],
    lead: 'Handles everyday campus operations: interactive weekly timetables across TimeSlots, structured online exams & assignments with submission tracking, plus Cloudinary media management for profile photos and attachments.',
    tabs: [
      {
        label: 'Exam Pipeline',
        code: `<span class="hl">Assessment Lifecycle:</span>\nTeacher publishes <span class="hl">Exam</span> + <span class="hl">ExamQuestion[]</span>\n  ↓ Student creates <span class="hl">ExamSubmission</span> + <span class="hl">ExamAnswer[]</span>\n  ↓ SubmissionStatus tracks DRAFT → SUBMITTED → GRADED\n  ↓ Final score writes cleanly into <span class="hl">Result</span> table`,
      },
    ],
    cards: [
      { title: 'Campus Easter Egg Nearby!', desc: 'Spot the giant soccer ball on the Schoolama quad? Ram it cleanly into the goalposts to score!' },
    ],
    links: [
      { label: 'Inspect Schoolama Repo ↗', href: 'https://github.com/Mastermoh0/schoolama', primary: true },
    ],
  },

  // ==========================================================
  // CITY 2: FEEDBACK ENGINE LAB
  // ==========================================================
  {
    id: 'feedback-piston',
    cityId: 'feedback',
    kicker: 'FEEDBACK ENGINE LAB · EXECUTION POD',
    title: 'Monaco Editor & Piston Sandbox',
    shortTitle: 'Piston Code Sandbox',
    x: 62,
    z: -56,
    radius: 5.4,
    color: '#38bdf8',
    camOffset: { x: -6, y: 8, z: 9 },
    tech: ['React 19', 'Vite 7', 'Monaco Editor', 'Piston API', 'Express 5'],
    lead: 'Students write real code inside an embedded VS Code-powered Monaco Editor and execute it inside isolated multi-language containers via the Piston API—capturing stdout, stderr, and runtime diagnostics safely.',
    tabs: [
      {
        label: 'Execution Flow',
        code: `<span class="hl">Monaco → Express → Piston Sandbox:</span>\n1. Student writes exercise code in <span class="hl">Monaco Editor</span>\n2. Frontend POSTs payload to Express 5 <span class="hl">routes/</span>\n3. <span class="hl">services/pistonService</span> runs code in isolated sandbox\n4. Compiler/runtime output feeds straight into the AI hint loop`,
      },
    ],
    cards: [
      { title: 'Safe Untrusted Execution', desc: 'Zero host execution risk—student submissions run inside ephemeral Piston sandboxes with zero API key friction.', dark: true },
    ],
    links: [
      { label: 'Inspect Feedback Engine Repo ↗', href: 'https://github.com/Mastermoh0/intelligent-feedback-engine', primary: true },
    ],
  },
  {
    id: 'feedback-rag',
    cityId: 'feedback',
    kicker: 'FEEDBACK ENGINE LAB · KNOWLEDGE CORE',
    title: 'MongoDB Atlas RAG Pipeline',
    shortTitle: 'RAG Vector Core',
    x: 78,
    z: -62,
    radius: 5.5,
    color: '#38bdf8',
    camOffset: { x: 0, y: 9, z: 11 },
    tech: ['MongoDB Atlas', 'Mongoose ODM', 'RAG Pipeline', 'PDF Course Materials', 'Node.js 22'],
    lead: 'Lecturers upload real university course PDFs into CourseMaterial collections. Whenever a student gets stuck, the RAG service retrieves relevant syllabus chunks so hints match what was actually taught in class.',
    tabs: [
      {
        label: 'RAG Architecture',
        code: `<span class="hl">Course-Grounded Retrieval:</span>\nLecturer PDF Upload → Parsed & indexed in <span class="hl">CourseMaterial</span>\n  ↓ Student triggers hint on an <span class="hl">Exercise</span>\n  ↓ <span class="hl">services/ragService</span> fetches matching lecture context\n  ↓ Grounded context injected into Groq Socratic prompt`,
      },
    ],
    cards: [
      { title: 'Multi-Institution Scoping', desc: 'Every CourseMaterial and Exercise document is strictly scoped to its lecturer institution.' },
    ],
    links: [
      { label: 'Inspect Feedback Engine Repo ↗', href: 'https://github.com/Mastermoh0/intelligent-feedback-engine', primary: true },
    ],
  },
  {
    id: 'feedback-groq',
    cityId: 'feedback',
    kicker: 'FEEDBACK ENGINE LAB · AI BRAIN',
    title: 'Groq LLaMA 3 Socratic Core',
    shortTitle: 'Groq LLaMA 3 Brain',
    x: 90,
    z: -48,
    radius: 5.5,
    color: '#38bdf8',
    camOffset: { x: 8, y: 8.5, z: 9 },
    tech: ['Groq SDK (LLaMA 3)', 'Hugging Face Inference', 'Socratic Prompting', 'Express 5'],
    lead: 'Instead of handing students copy-paste solutions, the AI Socratic engine diagnoses logical mistakes using Groq-accelerated LLaMA 3 + Hugging Face fallback, guiding learners step-by-step with targeted questions.',
    tabs: [
      {
        label: 'Hint Guardrails',
        code: `<span class="hl">Socratic Pedagogy Rules:</span>\n• Never reveals full working solution code\n• Reads student's code + Piston error trace + RAG notes\n• Returns progressive micro-hints tailored to exact bug line\n• Logs session trajectory for lecturer review`,
      },
    ],
    cards: [
      { title: 'Sub-Second Inference', desc: 'Groq LPU inference delivers near-instant Socratic hints right inside the live coding session.', dark: true },
    ],
    links: [
      { label: 'Inspect Feedback Engine Repo ↗', href: 'https://github.com/Mastermoh0/intelligent-feedback-engine', primary: true },
    ],
  },
  {
    id: 'feedback-analytics',
    cityId: 'feedback',
    kicker: 'FEEDBACK ENGINE LAB · OBSERVATORY',
    title: 'Lecturer Analytics & JWT Auth',
    shortTitle: 'Lecturer Observatory',
    x: 72,
    z: -34,
    radius: 5.4,
    color: '#38bdf8',
    camOffset: { x: -7, y: 8, z: 10 },
    tech: ['JWT + bcryptjs', 'Role-Based Auth', 'Mongoose Models', 'Tailwind CSS v4'],
    lead: 'Gives university lecturers real-time visibility into class misconceptions, common compiler/runtime errors, active sessions, and exercise completion across cohorts—protected by JWT + bcryptjs.',
    tabs: [
      {
        label: 'Backend Modules',
        code: `<span class="hl">backend/</span>\n├── controllers/  (auth, chat, exercises, materials)\n├── middleware/   (JWT role guard: student | lecturer)\n├── models/       (User, Session, Exercise, CourseMaterial)\n├── routes/       (Express 5 modular routers)\n└── services/     (AI, Piston, RAG engines)`,
      },
    ],
    cards: [
      { title: 'Lab Easter Egg!', desc: 'Drive through all 3 glowing cyan Energy Arches on the lab loop to trigger an Overclock Turbo Burst!' },
    ],
    links: [
      { label: 'Inspect Feedback Engine Repo ↗', href: 'https://github.com/Mastermoh0/intelligent-feedback-engine', primary: true },
    ],
  },

  // ==========================================================
  // CITY 3: MOH STUDIOS TOWN
  // ==========================================================
  {
    id: 'moh-hq',
    cityId: 'mohstudios',
    kicker: 'MOH STUDIOS TOWN · AGENCY HQ',
    title: 'Moh Studios Double-Arch HQ',
    shortTitle: 'Moh Studios HQ',
    x: 78,
    z: 22,
    radius: 5.8,
    color: '#a3e635',
    camOffset: { x: 0, y: 8.5, z: 12 },
    tech: ['Web Design', 'GSAP ScrollTrigger', 'Lenis', 'SEO & AEO', 'Vercel CI/CD'],
    lead: 'My founder-led creative web studio based in Abuja, serving ambitious businesses across Nigeria, the UK, US, and worldwide. Custom design, 60fps motion, SEO/AEO foundations, and 100% client ownership.',
    tabs: [
      {
        label: 'Packages',
        code: `<span class="hl">01 · Essential</span>       ₦250,000 / $450  / £350   (Up to 4 pages)\n<span class="hl">02 · Signature</span>       ₦600,000 / $1,000 / £800  (Custom + GSAP)\n<span class="hl">03 · Signature Plus</span>  ₦1,000,000 / $1,800 / £1,400 (10p + CMS)`,
      },
    ],
    cards: [
      { title: 'Live in Production', desc: 'Hosted at mohstudio.com.ng with automated GitHub Actions deploys and custom OpenGraph/JSON-LD/llms.txt AEO.', dark: true },
    ],
    links: [
      { label: 'Visit mohstudio.com.ng ↗', href: 'https://mohstudio.com.ng/', primary: true },
      { label: 'GitHub Org (@mohstudios) ↗', href: 'https://github.com/mohstudios' },
    ],
  },
  {
    id: 'moh-adron',
    cityId: 'mohstudios',
    kicker: 'MOH STUDIOS · CLIENT SHOWCASE 01',
    title: 'Adron Homes Pavilion',
    shortTitle: 'Adron Homes Demo',
    x: 92,
    z: 8,
    radius: 5.2,
    color: '#84cc16',
    camOffset: { x: 7, y: 7.5, z: 9 },
    tech: ['Real Estate UX', 'Instant Estate Filter', 'Naira Installment Engine', 'WhatsApp Booking'],
    lead: 'High-conversion redesign of Nigeria’s leading housing developer—preserving Adron’s authentic green/charcoal identity while adding instant Lagos/Ogun/Abuja search and a live Naira deposit & monthly plan calculator.',
    tabs: [
      {
        label: 'Highlights',
        code: `• Above-the-fold Estate Search (Location, Plot Size, Budget)\n• Interactive Naira Deposit & 12–36 Month Installment Calculator\n• One-click Site Inspection Booking Drawer → WhatsApp Sales`,
      },
    ],
    cards: [],
    links: [
      { label: 'Launch Live Adron Demo ↗', href: 'https://mohstudio.com.ng/demos/adron-homes/', primary: true },
    ],
  },
  {
    id: 'moh-oriki',
    cityId: 'mohstudios',
    kicker: 'MOH STUDIOS · CLIENT SHOWCASE 02',
    title: 'ORÍKÌ Botanical Boutique',
    shortTitle: 'ORÍKÌ Skincare Demo',
    x: 96,
    z: 22,
    radius: 5.2,
    color: '#e8a27c',
    camOffset: { x: 8, y: 7.5, z: 9 },
    tech: ['Luxury E-Commerce', '3-Step Ritual Finder', 'Slide-Out Naira Bag', 'Custom Studio Imagery'],
    lead: 'Skincare-first luxury storefront for Africa’s farm-to-skin botanical brand, featuring custom studio product photography, an interactive 3-step Ritual Finder quiz, and instant cart-to-WhatsApp checkout.',
    tabs: [
      {
        label: 'Highlights',
        code: `• Custom botanical studio photography & editorial typography\n• Guided 3-step Ritual Finder matching skin goals to routines\n• Live slide-out bag with Naira subtotals & quantity state`,
      },
    ],
    cards: [],
    links: [
      { label: 'Launch Live ORÍKÌ Demo ↗', href: 'https://mohstudio.com.ng/demos/oriki/', primary: true },
    ],
  },
  {
    id: 'moh-rubitec',
    cityId: 'mohstudios',
    kicker: 'MOH STUDIOS · CLIENT SHOWCASE 03',
    title: 'Rubitec Solar Micro-Grid Yard',
    shortTitle: 'Rubitec Solar Demo',
    x: 92,
    z: 36,
    radius: 5.2,
    color: '#facc15',
    camOffset: { x: 7, y: 7.5, z: 9 },
    tech: ['Engineering Broadsheet', 'Diesel-to-Solar kVA Ledger', 'Project Filter Table', 'RFP Handoff'],
    lead: 'Built as an architectural engineering broadsheet for commercial facility directors and estates—complete with a live Diesel-to-Solar kVA & monthly Naira fuel-savings ledger and commissioned Nigerian projects table.',
    tabs: [
      {
        label: 'Highlights',
        code: `• Live kVA, LiFePO4 storage & monthly diesel Naira savings ledger\n• Filterable table of commissioned Nigerian mini-grids & EPC sites\n• Direct Ikeja engineering audit request form`,
      },
    ],
    cards: [],
    links: [
      { label: 'Launch Live Rubitec Demo ↗', href: 'https://mohstudio.com.ng/demos/rubitec-solar/', primary: true },
    ],
  },

  // ==========================================================
  // CITY 4: BMO RESERVE DISTRICT
  // ==========================================================
  {
    id: 'bmo-socket',
    cityId: 'bmo',
    kicker: 'BMO RESERVE · REAL-TIME ENGINE',
    title: 'Socket.io Live Sync Spire',
    shortTitle: 'Socket.io Sync Spire',
    x: 28,
    z: 74,
    radius: 5.4,
    color: '#f4c150',
    camOffset: { x: -6, y: 9, z: 10 },
    tech: ['Socket.io v4.8', 'Next.js 14', 'Concurrently Dual Server', 'Zustand'],
    lead: 'BMO runs a dedicated real-time WebSocket server alongside Next.js 14 so household budget allocations, transactions, and category balances stay synced across devices instantly without manual refreshes.',
    tabs: [
      {
        label: 'Dual-Server Setup',
        code: `<span class="hl">npm run dev:all</span>\n├── Process 1: <span class="hl">next dev</span>              (Next.js 14 App + API)\n└── Process 2: <span class="hl">socket-server</span>         (Socket.io v4.8 live hub)\n    ↳ Broadcasts instant ledger diffs to connected clients`,
      },
    ],
    cards: [
      { title: 'Live Multi-Device Budgets', desc: 'Changes on one screen propagate immediately into Zustand stores on every connected tab.', dark: true },
    ],
    links: [
      { label: 'Inspect BMO Budget Repo ↗', href: 'https://github.com/Mastermoh0/bmo-budget-app', primary: true },
    ],
  },
  {
    id: 'bmo-dexie',
    cityId: 'bmo',
    kicker: 'BMO RESERVE · OFFLINE VAULT',
    title: 'Dexie.js Offline IndexedDB Vault',
    shortTitle: 'Dexie Offline Vault',
    x: 46,
    z: 84,
    radius: 5.5,
    color: '#f4c150',
    camOffset: { x: 0, y: 8.5, z: 11 },
    tech: ['Dexie.js (IndexedDB)', 'Prisma ORM', 'NextAuth v4', 'CryptoJS', 'bcryptjs'],
    lead: 'Engineered with local-first resilience: Dexie.js stores budget state right in browser IndexedDB so you can categorize expenses even offline, backed by Prisma + NextAuth + CryptoJS security.',
    tabs: [
      {
        label: 'Persistence Stack',
        code: `<span class="hl">Hybrid Storage Architecture:</span>\n• Client Cache:  <span class="hl">Dexie.js</span> (IndexedDB offline read/write)\n• Server DB:     <span class="hl">Prisma ORM</span> + Prisma Adapter\n• Auth & Crypto: <span class="hl">NextAuth.js</span> + <span class="hl">JWT</span> + <span class="hl">CryptoJS</span> + <span class="hl">Nodemailer</span>`,
      },
    ],
    cards: [],
    links: [
      { label: 'Inspect BMO Budget Repo ↗', href: 'https://github.com/Mastermoh0/bmo-budget-app', primary: true },
    ],
  },
  {
    id: 'bmo-analytics',
    cityId: 'bmo',
    kicker: 'BMO RESERVE · EXCHANGE',
    title: 'Zero-Based YNAB Analytics',
    shortTitle: 'YNAB Analytics Chart',
    x: 60,
    z: 70,
    radius: 5.4,
    color: '#f4c150',
    camOffset: { x: 8, y: 8.5, z: 9 },
    tech: ['Math.js', 'Recharts', 'Zod + React Hook Form', 'Radix UI', 'Framer Motion'],
    lead: 'Inspired by YNAB (You Need A Budget): give every unit of income a job with Math.js expression calculations, Zod-validated transaction forms, Radix UI primitives, and Recharts spending breakdowns.',
    tabs: [
      {
        label: 'Core Modules',
        code: `• <span class="hl">Math.js</span>          → Inline calculator math inside amount inputs\n• <span class="hl">Zod + RHF</span>        → Zero-error typed transaction validation\n• <span class="hl">Recharts</span>         → Category trends & cashflow visualizers\n• <span class="hl">Radix + Motion</span>   → Accessible dialogs, tabs & micro-motion`,
      },
    ],
    cards: [
      { title: 'Reserve Easter Egg!', desc: 'Drift around the Reserve Plaza to collect all 8 spinning Golden Budget Coins!' },
    ],
    links: [
      { label: 'Inspect BMO Budget Repo ↗', href: 'https://github.com/Mastermoh0/bmo-budget-app', primary: true },
    ],
  },

  // ==========================================================
  // CITY 5: NEAR STUDIO LOT
  // ==========================================================
  {
    id: 'near-reader',
    cityId: 'near',
    kicker: 'NEAR STUDIO LOT · OVERLAY RIG',
    title: 'Floating Translucent Teleprompter',
    shortTitle: 'Floating Script Reader',
    x: -74,
    z: -4,
    radius: 5.6,
    color: '#f59e0b',
    camOffset: { x: 0, y: 8.5, z: 12 },
    tech: ['Native Java', 'Android 8.0+', 'Floating Overlay Window', '100% Offline'],
    lead: 'Read your script right next to the front lens—either inside Near’s built-in studio camera or floating as a movable translucent reader directly over your phone’s native camera app.',
    tabs: [
      {
        label: 'Creator Workflow',
        code: `<span class="hl">Zero-Eye-Drift Recording:</span>\n1. Write or import local scripts (grouped takes per script)\n2. Position translucent reader right beneath front camera lens\n3. Countdown triggers simultaneous recording + smooth auto-scroll\n4. <span class="hl">Pause Script</span> pauses only words · <span class="hl">Quick Retake</span> discards & rewinds`,
      },
    ],
    cards: [
      { title: 'Animated 3D Rig Above You!', desc: 'Look up at the giant suspended translucent teleprompter screen actively scrolling live script lines over the film lot.', dark: true },
    ],
    links: [
      { label: 'Inspect Near Repo ↗', href: 'https://github.com/Mastermoh0/near-teleprompter', primary: true },
      { label: 'Download Android APK ↗', href: 'https://github.com/Mastermoh0/near-teleprompter/releases/latest' },
    ],
  },
  {
    id: 'near-camera',
    cityId: 'near',
    kicker: 'NEAR STUDIO LOT · SOUNDSTAGE',
    title: 'Native Java Camera & AE/AF Stage',
    shortTitle: 'Camera & AE/AF Rig',
    x: -88,
    z: 8,
    radius: 5.5,
    color: '#f59e0b',
    camOffset: { x: -7, y: 8.5, z: 11 },
    tech: ['Android Camera API', 'Tap-to-Focus', 'AE/AF Lock', 'Pixel 7 Pro Target'],
    lead: 'Built directly in native Java (no heavy cross-platform wrapper) with camera-level framing guides, tap-to-focus, long-press AE/AF exposure lock, and Bluetooth remote keycode support.',
    tabs: [
      {
        label: 'Hardware Controls',
        code: `• Target Baseline:  Android 8.0+ (Pixel 7 Pro primary target)\n• Camera Controls:  Tap preview to focus, long-press AE/AF lock\n• Recording Takes:  Grouped cleanly per script in local storage\n• Companion Docs:   Full <span class="hl">TUTORIAL.md</span> Java build walkthrough`,
      },
    ],
    cards: [],
    links: [
      { label: 'Read Full Java Build Tutorial ↗', href: 'https://github.com/Mastermoh0/near-teleprompter/blob/main/TUTORIAL.md', primary: true },
    ],
  },
  {
    id: 'near-apk',
    cityId: 'near',
    kicker: 'NEAR STUDIO LOT · MATERIAL 3 BOOTH',
    title: 'Offline Material 3 & APK Releases',
    shortTitle: 'Material 3 & APK Kiosk',
    x: -74,
    z: 22,
    radius: 5.5,
    color: '#f59e0b',
    camOffset: { x: 0, y: 8, z: 11 },
    tech: ['Material 3 UI', 'Offline-First', 'Signed APK Releases', 'Update Checker'],
    lead: 'A warm Material 3 workspace designed for creators who shoot anywhere—prompting and recording run 100% offline with zero accounts or cloud lock-in, plus an optional GitHub Release update checker.',
    tabs: [
      {
        label: 'Privacy & Releases',
        code: `• Scripts & video takes stay 100% local on device\n• Zero login walls, zero subscriptions, zero watermarks\n• Pre-built installable Android APK published on GitHub Releases`,
      },
    ],
    cards: [
      { title: 'Film Lot Easter Egg!', desc: 'Hit the yellow Director Stunt Ramp at speed right next to the Camera Stage to capture a flying Action Take!' },
    ],
    links: [
      { label: 'Download Latest APK ↗', href: 'https://github.com/Mastermoh0/near-teleprompter/releases/latest', primary: true },
      { label: 'View GitHub Repo ↗', href: 'https://github.com/Mastermoh0/near-teleprompter' },
    ],
  },
];
