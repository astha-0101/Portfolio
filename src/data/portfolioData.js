/**
 * ════════════════════════════════════════════════════════════════════════════
 *  portfolioData.js — everything ABOUT YOU. Edit this file to change the content.
 * ════════════════════════════════════════════════════════════════════════════
 *
 *  Look & behaviour live in siteConfig.js; model/image/audio paths live in assetsConfig.js.
 *  Every section (Home, About, Experience, Projects, Skills, Achievements,
 *  Contact) renders from the objects below. You never touch a component to add,
 *  remove or reword something.
 *
 *  RULES OF THUMB
 *   • Optional fields can be left out, or set to '' / [] — the matching piece of
 *     the page simply doesn't render (no empty labels, no dead buttons).
 *   • Lists render in the order you write them. Put the entry you want first, first.
 *   • Dates are plain text, shown exactly as you type them ('2024 – 2028', 'Jun 2025').
 *   • Never put a link you haven't verified. An empty link is hidden; a wrong one is worse.
 *
 *  QUICK RECIPES (copy → paste → edit)
 *  ─────────────────────────────────────────────────────────────────────────────
 *  ADD A PROJECT      → copy any block inside `projects`, change the fields.
 *                         { id: 'my-app', title: 'My App', summary: '…', tech: ['React'],
 *                           github: 'https://github.com/…', live: 'https://…' }
 *                       Only `id`, `title` and `summary` are required.
 *
 *  ADD AN INTERNSHIP  → add an object to `experience` (it is empty now, so the whole
 *                       Experience block is hidden until you do):
 *                         { id: 'acme-intern', role: 'Backend Intern', org: 'Acme Ltd',
 *                           type: 'Internship', start: 'Jun 2025', end: 'Aug 2025',
 *                           summary: 'What you did.', highlights: ['Built X', 'Improved Y'],
 *                           tech: ['Node.js'] }
 *                       Use `current: true` instead of `end` for a role you still hold.
 *
 *  ADD A SKILL        → add a line to `skills`:   { name: 'Docker', category: 'tools' }
 *                       It appears in the matching category automatically.
 *                       Categories are defined in `skillCategories` (add one there to
 *                       create a new shelf — e.g. { id: 'cloud', title: 'Cloud', … }).
 *
 *  ADD AN ACHIEVEMENT → add to `achievements` (see the examples there).
 *  ADD AN EDUCATION   → add to `education`.
 *  CHANGE A LINK      → edit `socials` (or `personal.email`).
 *  MAKE THE FORM WORK → fill in `contact.formEndpoint` and/or `personal.email` (see Contact).
 * ════════════════════════════════════════════════════════════════════════════
 */

/* ─────────────────────────────  PERSONAL  ───────────────────────────── */
export const personal = {
  name: 'Astha Singh',
  /** Shown on the hero, split on the first space: "Astha" / "Singh". */
  roles: ['Backend Developer', 'AI/ML Explorer'],
  /** The line under the name on the hero. */
  tagline: 'I don’t just write code. I create possibilities.',
  /** OPTIONAL — shown in Contact and used for the "mailto" fallback. Leave '' to hide. */
  email: 'asthasingh.1226@gmail.com',
  /** OPTIONAL — e.g. 'Chennai, India'. Leave '' to hide. */
  location: '',
  /** About section copy. Each string becomes a paragraph. */
  about: [
    'I’m a Computer Science student passionate about backend development, problem-solving and artificial intelligence. I enjoy building practical applications, understanding how systems work and turning ideas into working products.',
  ],
  /** Short chips in About ("what I enjoy"). Optional. */
  interests: [
    'Backend development',
    'Problem-solving',
    'Artificial intelligence',
    'Building practical applications',
    'Understanding how systems work',
    'Turning ideas into working products',
  ],
};

/* ─────────────────────────────  CHAPTER TEXT  ───────────────────────────
 * Titles / intros of each chapter. The `id`s are the page anchors — keep them. */
export const chapters = {
  about: { numeral: 'II', kicker: 'About', title: 'The Hall of Origins', intro: 'Where the story begins — the student behind the spells.' },
  projects: { numeral: 'III', kicker: 'Projects', title: 'The Spellcraft Laboratory', intro: 'Every artifact here is a working experiment. Open one to read its grimoire.' },
  skills: { numeral: 'IV', kicker: 'Skills', title: 'The Alchemy Room', intro: 'Each potion is a technology I have brewed with, shelved by craft.' },
  achievements: { numeral: 'V', kicker: 'Achievements', title: 'The Hall of Legends', intro: 'Milestones earned along the way.' },
  contact: { numeral: 'VI', kicker: 'Contact', title: 'The Last Letter', intro: '' },
};

/* ─────────────────────────────  EDUCATION  ──────────────────────────────
 * Fields: degree*, institution*, shortDegree (used on the hero), field, start, end,
 *         grade: { label, value, scale }  (rendered as a ring), notes: [] , location */
export const education = [
  {
    id: 'btech-srm',
    degree: 'B.Tech Computer Science and Engineering',
    shortDegree: 'B.Tech CSE',
    institution: 'SRM Institute of Science and Technology',
    start: '2024',
    end: '2028',
    grade: { label: 'CGPA', value: '9.3', scale: '10' },
    notes: [],
  },
];

/* ─────────────────────  EXPERIENCE / INTERNSHIPS / JOBS  ─────────────────
 * Currently empty → the Experience block is hidden. Add entries to show it.
 * Fields: role*, org*, type ('Internship' | 'Job' | 'Freelance' | …), location,
 *         start, end, current (true = "Present"), summary, highlights: [], tech: [], link
 *
 * EXAMPLE (uncomment, edit, save):
 *   {
 *     id: 'acme-intern',
 *     role: 'Backend Developer Intern',
 *     org: 'Acme Ltd',
 *     type: 'Internship',
 *     start: 'Jun 2025',
 *     end: 'Aug 2025',
 *     summary: 'Worked on the order-processing service.',
 *     highlights: ['Built a REST endpoint for …', 'Wrote integration tests'],
 *     tech: ['Node.js', 'MongoDB'],
 *     link: '',
 *   },
 */
export const experience = [];

/* ────────────────  RESEARCH & PUBLICATIONS  (hidden for now)  ────────────────
 * Nothing on the site reads this list yet, so it is invisible. When you have a paper, add it here
 * and ask for the section to be switched on (it reuses the Experience/records styling — no redesign).
 *
 * { id: 'my-paper',
 *   title: 'Paper title',
 *   area: 'Research area',
 *   description: 'What it is about.',
 *   contribution: 'What you did.',
 *   coAuthors: ['Name One', 'Name Two'],   // optional
 *   venue: 'Conference / Journal',          // optional
 *   date: 'Mar 2026',
 *   status: 'Under Review',   // 'Research in Progress' | 'Under Review' | 'Accepted' | 'Published'
 *   link: '' }                // paper URL, only when real
 */
export const research = [];

/* ─────────────────────────────  PROJECTS  ───────────────────────────────
 * Fields:
 *   id*, title*, summary*       short card text
 *   tagline                     one italic line under the title
 *   description                 string or [paragraphs] shown in the detail panel
 *   highlights: []              bullet list in the detail panel
 *   tech: []                    technology chips
 *   github, live                links — leave '' if there isn't one (button is hidden)
 *   highlight: { value, label } optional gold badge, e.g. { value: '88.90%', label: 'accuracy' }
 *   relic                       the "magical artifact" this project is represented by
 *   icon                        'clock' | 'book' | 'crystal' | 'eye' | 'sigil' | 'code' | 'search'
 *   accent                      optional card glow colour, e.g. '#8C172D'
 *   year, status                optional small labels ('2025', 'In progress')
 *
 * GitHub links are blank on purpose: no repository URLs were supplied, and none are invented.
 * Paste the real ones and the "GitHub" buttons appear.
 */
export const projects = [
  {
    id: 'queue-cure',
    title: 'Queue Cure',
    tagline: 'Real-time queues, without the waiting-room chaos.',
    summary: 'A real-time queue management system with patient, doctor and receptionist roles, token management, ETA calculation, reconnection handling and concurrency control.',
    description: [
      'Queue Cure is a real-time queue management system built around three roles — patient, doctor and receptionist — each with their own view of the same live queue.',
    ],
    highlights: [
      'Patient, doctor and receptionist roles',
      'Token management',
      'ETA calculation',
      'Reconnection handling',
      'Concurrency control',
    ],
    tech: ['React', 'Node.js', 'Express', 'Socket.IO', 'MongoDB'],
    github: '',
    live: '',
    relic: 'A magical clock with a sequence of glowing queue tokens.',
    icon: 'clock',
    accent: '#8C172D',
  },
  {
    id: 'complyiq',
    title: 'ComplyIQ',
    tagline: 'Regulatory change, made readable.',
    summary: 'A regulatory intelligence dashboard covering RBI, SEBI, IRDAI and MCA updates.',
    description: [
      'ComplyIQ is a regulatory intelligence dashboard that brings updates from RBI, SEBI, IRDAI and MCA together in one place.',
    ],
    highlights: ['Covers RBI, SEBI, IRDAI and MCA updates'],
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Groq API'],
    github: '',
    live: '',
    relic: 'An enchanted regulatory book with floating documents.',
    icon: 'book',
    accent: '#5b3aa8',
  },
  {
    id: 'smart-search-engine',
    title: 'Smart Search Engine',
    tagline: 'Search that understands meaning, not just keywords.',
    summary: 'A hybrid semantic search system built around approximately 10,000 Amazon product titles.',
    description: [
      'A hybrid search system that combines semantic search (Sentence Transformers via txtai) with BM25 keyword ranking, built around approximately 10,000 Amazon product titles and served through a Streamlit interface.',
    ],
    highlights: ['Hybrid retrieval: semantic embeddings + BM25', 'Approximately 10,000 Amazon product titles', 'Streamlit interface'],
    tech: ['Python', 'txtai', 'Sentence Transformers', 'BM25', 'Streamlit'],
    highlight: { value: '~10,000', label: 'product titles' },
    github: '',
    live: '',
    relic: 'A glowing crystal that discovers hidden information.',
    icon: 'crystal',
    accent: '#2f6f8f',
  },
  {
    id: 'visioncare-ai',
    title: 'VisionCare AI',
    tagline: 'Deep learning for diabetic retinopathy.',
    summary: 'A diabetic retinopathy classification project on the APTOS 2019 dataset. EfficientNetB0 achieved 88.90% accuracy.',
    description: [
      'VisionCare AI classifies diabetic retinopathy from retinal images using the APTOS 2019 dataset, built with CNN architectures including ResNet50, MobileNetV2 and EfficientNetB0.',
      'EfficientNetB0 achieved 88.90% accuracy.',
    ],
    highlights: ['APTOS 2019 dataset', 'ResNet50, MobileNetV2 and EfficientNetB0', 'EfficientNetB0: 88.90% accuracy'],
    tech: ['Python', 'TensorFlow', 'Keras', 'CNN', 'ResNet50', 'MobileNetV2', 'EfficientNetB0'],
    highlight: { value: '88.90%', label: 'EfficientNetB0 accuracy' },
    github: '',
    live: '',
    relic: 'A magical eye — a crystal lens.',
    icon: 'eye',
    accent: '#b3703a',
  },
  {
    id: 'online-voting-system',
    title: 'Online Voting System',
    tagline: 'Every vote protected, every voter verified.',
    summary: 'A secure online voting application with user authentication and protected voting workflows.',
    description: [
      'A secure online voting application with user authentication and protected voting workflows.',
    ],
    highlights: ['User authentication', 'Protected voting workflows', 'Automated API tests with Jest and Supertest'],
    tech: ['Node.js', 'Express.js', 'MongoDB', 'JWT', 'bcrypt', 'Jest', 'Supertest'],
    github: '',
    live: '',
    relic: 'A sealed ballot chest guarded by a glowing seal.',
    icon: 'seal',
    accent: '#2f7a5f',
  },
  {
    id: 'cirqle-campus-connect',
    title: 'Cirqle — Campus Connect',
    tagline: 'Meet someone new on campus, face to face.',
    summary: 'A real-time video chat platform designed to connect students through random matching and live communication.',
    description: [
      'A real-time video chat platform designed to connect students through random matching and live communication.',
    ],
    highlights: ['Random matching between students', 'Live video communication'],
    tech: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Socket.IO', 'WebRTC'],
    github: '',
    live: '',
    relic: 'Two linked scrying circles that glow when a stranger appears.',
    icon: 'star',
    accent: '#a8326a',
  },
];

/* ──────────────────────────────  SKILLS  ────────────────────────────────
 * 1) `skillCategories` defines the shelves (order, title, potion colour).
 * 2) `skills` is a flat list. `category` must match a shelf `id`.
 *    Optional per skill: note (shown on hover/focus).
 *
 * Add a skill  → add one line to `skills`.   Add a shelf → add one to `skillCategories`.
 * Shelves with no skills are hidden automatically.
 */
export const skillCategories = [
  { id: 'programming', title: 'Programming Languages', blurb: 'Languages', color: '#d49a45' },
  { id: 'query', title: 'Query Language', blurb: 'Data queries', color: '#e0b25a' },
  { id: 'backend', title: 'Backend', blurb: 'Servers & APIs', color: '#b3203d' },
  { id: 'frontend', title: 'Frontend', blurb: 'Interfaces', color: '#7a4dff' },
  { id: 'databases', title: 'Databases', blurb: 'Data stores', color: '#2f9e8f' },
  { id: 'aiml', title: 'AI / ML', blurb: 'Learning systems', color: '#c7457f' },
  { id: 'tools', title: 'Tools', blurb: 'Workflow & testing', color: '#8aa3b8' },
];

export const skills = [
  { name: 'Java', category: 'programming' },
  { name: 'C++', category: 'programming' },
  { name: 'Python', category: 'programming' },
  { name: 'JavaScript', category: 'programming' },
  { name: 'SQL', category: 'query' },

  { name: 'Node.js', category: 'backend' },
  { name: 'Express.js', category: 'backend' },
  { name: 'REST APIs', category: 'backend' },
  { name: 'JWT', category: 'backend' },
  { name: 'Socket.IO', category: 'backend' },

  // Only technologies that appear in your projects are listed here — add the rest yourself.
  { name: 'React.js', category: 'frontend', note: 'Queue Cure, ComplyIQ, Cirqle' },
  { name: 'HTML5', category: 'frontend' },
  { name: 'CSS3', category: 'frontend' },
  { name: 'Streamlit', category: 'frontend', note: 'Smart Search Engine' },

  { name: 'MongoDB', category: 'databases' },
  { name: 'MySQL', category: 'databases' },

  { name: 'Machine Learning', category: 'aiml' },
  { name: 'Deep Learning', category: 'aiml' },
  { name: 'CNN', category: 'aiml' },
  { name: 'Sentence Transformers', category: 'aiml' },
  { name: 'LLM Integration', category: 'aiml' },

  { name: 'Git', category: 'tools' },
  { name: 'GitHub', category: 'tools' },
  { name: 'Postman', category: 'tools' },
  { name: 'Jest', category: 'tools' },
  { name: 'Supertest', category: 'tools' },
];

/* ──────────────────────  ACHIEVEMENTS & CERTIFICATIONS  ──────────────────
 * Fields: title*, metric (the big gold text), issuer, date, description,
 *         type ('academic' | 'competition' | 'certification' | 'milestone'), link
 * Only list things that are true and that you can back up.
 */
export const achievements = [
  { id: 'cgpa', title: 'Academic standing', metric: '9.3/10', issuer: 'SRM Institute of Science and Technology', description: 'CGPA in B.Tech Computer Science and Engineering.', type: 'academic' },
  { id: 'nptel-java', title: 'NPTEL — Programming in Java', metric: '90/100', description: 'Certification score.', type: 'certification' },
  { id: 'vision2web', title: 'VISION2WEB', metric: '32/199', issuer: 'SRM', description: 'SRM qualifier.', type: 'competition' },
  { id: 'codequest', title: 'Bharat Academix CodeQuest', metric: '1500+', description: 'Advanced from 1500+ teams to the prototype stage.', type: 'competition' },
  { id: 'leetcode', title: 'LeetCode', metric: '250+', description: 'Problems solved.', type: 'milestone' },
];

/* ──────────────────────────  SOCIAL LINKS  ───────────────────────────────
 * id: 'github' | 'linkedin' | 'mail' | 'link'  (picks the icon). Empty url = hidden. */
export const socials = [
  { id: 'github', label: 'GitHub', url: 'https://github.com/astha-0101', handle: 'astha-0101' },
  { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/astha-singh-cse-core/', handle: 'astha-singh-cse-core' },
];

/* ───────────────────────────────  CONTACT  ───────────────────────────────
 * The form needs somewhere to send messages. Choose ONE (or both):
 *
 *  A) formEndpoint — a form-backend URL. Easiest free options:
 *       Formspree  → https://formspree.io  (create a form, paste 'https://formspree.io/f/xxxxxxx')
 *       Web3Forms  → https://web3forms.com (also set `formAccessKey`)
 *     Messages are POSTed as JSON; the visitor sees a success / error state.
 *
 *  B) personal.email — if no endpoint is set, the button opens the visitor's mail app with the
 *     message pre-filled (a real "mailto:"). Works anywhere, no account needed.
 *
 * With neither set, the form shows a polite "not connected yet" message and points to your socials.
 */
export const contact = {
  letter: 'Every great idea begins with a conversation. Let’s build something extraordinary.',
  formEndpoint: 'https://api.web3forms.com/submit',   // Web3Forms (free)
  formAccessKey: '67ef2ec9-3790-4e9a-b40c-8147df6e5633',       // ← paste your Web3Forms access key here (it is meant to be public; lock it to your domain in the Web3Forms dashboard)
  subjectPrefix: 'Portfolio message',
};
