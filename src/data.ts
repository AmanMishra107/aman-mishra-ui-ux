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
export type Frame = { src: string; alt: string; caption: string; tall?: boolean }
export type Project = Omit<
  (typeof raw)[number],
  'gallery' | 'demoUrl' | 'cover' | 'featuredOrder'
> & {
  gallery: Frame[]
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
    problem: 'Visitors want to change their seats without having to enter their reservation again.',
    output: 'A task map, wireframes, an editable review screen and a component library.',
  },
  {
    id: 'web',
    name: 'Web design',
    hint: 'I turn a product story into a page that works from phone to desktop.',
    project: 'orvane',
    problem: 'A buyer comparing watch finishes needs the price and reference beside each edition, even on a phone.',
    output:
      'Page structure, typography, mobile and desktop layouts, and guidance for the widths between.',
  },
  {
    id: 'prototyping',
    name: 'Prototyping',
    hint: 'I make the important interactions testable before a full build.',
    project: 'tone-orbit',
    problem: 'Two audio controls on a single product page need to show the same playback position.',
    output: 'A flow for playing, pausing and resuming a sample, with a shared timeline for both controls.',
  },
  {
    id: 'commerce',
    name: 'E-commerce',
    hint: 'I design the details between picking a product and confirming an order.',
    project: 'rove',
    problem:
      'A shopper needs to see what a new size or delivery option will change before confirming.',
    output: 'A product selector, fit guide, shopping bag and order review with clear totals.',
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
  },
  {
    id: 'design-qa',
    name: 'Design QA',
    hint: 'I check that layouts, menus and controls work across screen sizes.',
    project: 'kirti-kunj',
    problem: 'Eight jewellery categories fit a desktop header. On a phone, visitors still need an easy way to find a piece and close the menu.',
    output: 'A review of responsive layouts, keyboard access and menu states, with issues and fixes grouped by screen.',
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
