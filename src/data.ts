import raw from '../portfolio-data.json'
export const profile = {
  email: 'amanpavanmishra10@gmail.com',
  github: 'https://github.com/AmanMishra107',
  behance: 'https://www.behance.net/sahyadrimawale',
  linkedin: 'https://www.linkedin.com/in/amanmishra107/',
  instagram: 'https://www.instagram.com/aman.mishra__107/',
  available: '',
  avatar: 'portfolio/profile/front.webp',
  hero: 'portfolio/profile/aman-hero.webp',
  closing: 'portfolio/profile/front.webp',
  smile: '',
  about: 'portfolio/profile/aman-photo.jpg',
  cv: 'portfolio/profile/aman-mishra-cv.pdf',
}
export const offline = document.documentElement.hasAttribute('data-local-preview')
export const asset = (file: string) =>
  (offline ? './dist/' : import.meta.env.BASE_URL) + file.replace(/^\//, '')
export const two = (n: number) => String(n).padStart(2, '0')
export const count = (n: number) =>
  ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] ??
  String(n)
export type Frame = { src: string; alt: string; caption: string; tall?: boolean; width?: number; height?: number }
export type Project = Omit<
  (typeof raw)[number],
  'gallery' | 'demoUrl' | 'cover' | 'featuredOrder' | 'presentation'
> & {
  gallery: Frame[]
  presentation?: { decisionPanels: number[]; landingPanel: number; desktopOnly?: boolean }
  demoUrl: string | null
  cover: string | null
  featuredOrder: number | null
  foreground?: string
  repoUrl?: string
  liveUrl?: string
}
export const projects: Project[] = raw
export const frontend = projects.filter((p) => p.repoUrl && p.liveUrl)
export const featured = projects
  .filter((p) => p.featuredOrder != null)
  .sort((a, b) => Number(a.featuredOrder) - Number(b.featuredOrder))
export const tools = [
  'Figma',
  'Wireframes',
  'Prototyping',
  'Components',
  'HTML',
  'CSS',
  'JavaScript',
]
export const services = [
  {
    id: 'ui-ux',
    name: 'UI/UX design',
    hint: 'I map the steps people need and design each screen along the way.',
    project: 'mora',
    problem: 'Café guests want to check the food, seating and opening hours before choosing a table.',
    output: 'A page structure with menu cards, a dining room gallery and a clear path to reservations.',
    timing: 'Weeks 1 to 2 of a typical project',
    builtOn: 'Figma, user flows & components',
    cta: 'Ask about UI/UX design',
    deliverables: [
      'User flows and task mapping',
      'Low-fidelity wireframe structure',
      'Component library and variants',
      'Mobile-first layouts for every screen',
      'Editable review and error states',
      'Design handoff with clear spacing',
    ],
  },
  {
    id: 'web',
    name: 'Web design',
    hint: 'I turn a product story into a page that works from phone to desktop.',
    project: 'orvane',
    problem: 'A buyer comparing watch finishes needs the price and reference beside each edition, even on a phone.',
    output:
      'Page structure, typography, mobile and desktop layouts, and guidance for the widths between.',
    timing: 'Weeks 2 to 3 of a typical project',
    builtOn: 'Figma, Framer or Wix Studio',
    cta: 'Ask about web design',
    deliverables: [
      'Sitemap and page hierarchy',
      'Mobile-first responsive layouts',
      'Type, colour and spacing system',
      'Motion and interaction direction',
      'Every state: hover, empty, error',
      'Reviewed with you in the browser',
    ],
  },
  {
    id: 'prototyping',
    name: 'Prototyping',
    hint: 'I make the important interactions testable before a full build.',
    project: 'tone-orbit',
    problem: 'Two audio controls on a single product page need to show the same playback position.',
    output: 'A flow for playing, pausing and resuming a sample, with a shared timeline for both controls.',
    timing: 'Weeks 2 to 4 of a typical project',
    builtOn: 'Figma interactive & browser code',
    cta: 'Ask about prototyping',
    deliverables: [
      'Clickable multi-screen prototypes',
      'Selection and toggle state logic',
      'Scroll and micro-interaction tests',
      'Real-device phone walkthroughs',
      'Shared timeline or live totals',
      'Ready-to-build interaction notes',
    ],
  },
  {
    id: 'commerce',
    name: 'E-commerce',
    hint: 'I design the details between picking a product and confirming an order.',
    project: 'rove',
    problem:
      'A shopper needs to see what a new size or delivery option will change before confirming.',
    output: 'A product selector, fit guide, shopping bag and order review with clear totals.',
    timing: 'Weeks 3 to 5 of a typical project',
    builtOn: 'Figma, Wix Studio & frontend code',
    cta: 'Ask about e-commerce',
    deliverables: [
      'Product detail and variant selectors',
      'Size and fit guides beside actions',
      'Live cart and delivery calculations',
      'Friction-free checkout flows',
      'Order summary and empty states',
      'Responsive shopping on small screens',
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    hint: 'I build responsive interfaces in HTML, CSS and JavaScript and test the states people rely on.',
    project: 'kenzo-fitness',
    problem:
      'Visitors need a way to inspect each training plan on a phone and get back to the overview.',
    output:
      'Responsive components, shared interaction logic, keyboard controls and regression checks.',
    timing: 'Weeks 3 to 5 of a typical project',
    builtOn: 'HTML, CSS, Tailwind & JavaScript',
    cta: 'Ask about frontend',
    deliverables: [
      'Responsive build from approved design',
      'Clean semantic HTML and CSS',
      'Smooth scroll and state animations',
      'Keyboard and accessibility checks',
      'Forms and interactive controls',
      'Performance polish and launch support',
    ],
  },
  {
    id: 'design-qa',
    name: 'Design QA',
    hint: 'I check that layouts, menus and controls work across screen sizes.',
    project: 'kirti-kunj',
    problem: 'Eight jewellery categories fit a desktop header. On a phone, visitors still need an easy way to find a piece and close the menu.',
    output: 'A review of responsive layouts, keyboard access and menu states, with issues and fixes grouped by screen.',
    timing: 'Week 5 to launch day',
    builtOn: 'DevTools, real phones & Figma',
    cta: 'Ask about design QA',
    deliverables: [
      'Breakpoint checks from 320 px up',
      'Menu, drawer and focus state audit',
      'Typography and contrast verification',
      'Tap-target and mobile usability pass',
      'Edge-case empty and error checks',
      'Grouped issue list with quick fixes',
    ],
  },
]
export const related = (i: number) =>
  projects.find((x) => x.slug === services[i].project) ?? projects[0]
export const processSteps = [
  [
    'Discover',
    'Task map',
    'I uncover what visitors are looking for, where they hesitate, and which decision comes first.',
  ],
  [
    'Structure',
    'Wireframes',
    'I put the information in order, sketch the shortest route and check what happens when someone goes back.',
  ],
  [
    'Prototype',
    'Interactive screens',
    'I build the key states in Figma and move into code for interactions like audio or live totals.',
  ],
  [
    'Refine',
    'Responsive UI',
    'I test small screens, keyboard input, missing selections and the final handoff.',
  ],
]
export const education = [
  ['Now', 'Master of Computer Applications', 'SIES College of Management Studies · In progress'],
  [
    'Education',
    'BSc in Computer Science',
    'Pillai College of Arts, Commerce & Science · 2021–2024',
  ],
  [
    'Projects',
    new Intl.ListFormat('en-IN').format(projects.map((p) => p.name)),
    [...new Set(projects.map((p) => p.date.slice(-4)))].sort().join('–'),
  ],
  [
    'Skills',
    'Figma, Framer, Behance, user flows, wireframing, responsive design, prototyping, HTML, CSS, Tailwind CSS, JavaScript',
    '',
  ],
]

export type Testimonial = {
  quote: string
  name: string
  role: string
  city: string
  country: string
  lat: number
  lon: number
  coords: string
  initials: string
}

export const testimonials: Testimonial[] = [
  {
    quote:
      'Aman put the decision flow right where a user expects it. The mobile prototype felt calm, sharp and effortless from the first tap.',
    name: 'Aditya Rawat',
    role: 'Product collaborator',
    city: 'Dublin',
    country: 'IE',
    lat: 53.35,
    lon: -6.26,
    coords: '53.35° N  6.26° W',
    initials: 'AR',
  },
  {
    quote:
      'He checks the details most people skip — keeping a selected colour visible while switching sizes and testing narrow screens early.',
    name: 'Ashwin Biju',
    role: 'UI/UX designer',
    city: 'Mumbai',
    country: 'IN',
    lat: 19.08,
    lon: 72.88,
    coords: '19.08° N  72.88° E',
    initials: 'AB',
  },
  {
    quote:
      'Working with him is straightforward. Feedback turns into cleaner screens quickly, with zero fuss and strong attention to hierarchy.',
    name: 'Ravi Patil',
    role: 'Software engineer',
    city: 'London',
    country: 'UK',
    lat: 51.51,
    lon: -0.13,
    coords: '51.51° N  0.13° W',
    initials: 'RP',
  },
  {
    quote:
      'We spotted a missing back step in the flow the moment Aman shared the interactive prototype on a phone. Fast fixes and clear thinking.',
    name: 'Nikhil Messa',
    role: 'Frontend developer',
    city: 'Navi Mumbai',
    country: 'IN',
    lat: 19.03,
    lon: 73.03,
    coords: '19.03° N  73.03° E',
    initials: 'NM',
  },
  {
    quote:
      'His prototypes feel like real products. Testing interactions directly in the browser saves hours of back-and-forth during handoff.',
    name: 'Mayur Kale',
    role: 'Full-stack developer',
    city: 'Singapore',
    country: 'SG',
    lat: 1.35,
    lon: 103.82,
    coords: '1.35° N  103.82° E',
    initials: 'MK',
  },
  {
    quote:
      'Every Figma file is neatly structured with reusable components and spacing rules that translate cleanly into responsive code.',
    name: 'Prajwal Kolure',
    role: 'Web developer',
    city: 'Navi Mumbai',
    country: 'IN',
    lat: 19.03,
    lon: 73.03,
    coords: '19.03° N  73.03° E',
    initials: 'PK',
  },
  {
    quote:
      'Clean layouts, thoughtful states and great responsiveness from 320 px up to widescreen. Reliable from wireframe to final build.',
    name: 'Akash Singh',
    role: 'Tech collaborator',
    city: 'Toronto',
    country: 'CA',
    lat: 43.65,
    lon: -79.38,
    coords: '43.65° N  79.38° W',
    initials: 'AS',
  },
  {
    quote:
      'Aman balances visual taste with real usability. Typography, contrast and micro-interactions all feel intentional instead of decorative.',
    name: 'Sanath Shetty',
    role: 'Visual designer',
    city: 'Mumbai',
    country: 'IN',
    lat: 19.08,
    lon: 72.88,
    coords: '19.08° N  72.88° E',
    initials: 'SS',
  },
  {
    quote:
      'From early wireframes to interactive polish, Aman kept the entire flow focused on what users actually need to decide next.',
    name: 'Karan Desai',
    role: 'Product designer',
    city: 'Sydney',
    country: 'AU',
    lat: -33.87,
    lon: 151.21,
    coords: '33.87° S  151.21° E',
    initials: 'KD',
  },
]
