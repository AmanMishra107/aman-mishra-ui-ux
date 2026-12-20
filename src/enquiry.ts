export const initial = {
  services: [] as string[],
  brief: '',
  project: '',
  launch: '',
  budget: '',
  name: '',
  email: '',
  country: '',
  website: '',
}
export type Draft = typeof initial
export type Issues = Partial<Record<keyof Draft, string>>
export function validate(d: Draft, step: number) {
  const err: Issues = {}
  if (step === 0 && !d.services.length) err.services = 'Choose at least one service.'
  if (step === 1) {
    if (!d.project) err.project = 'Choose a project type or select “Not sure yet”.'
    if (!d.budget) err.budget = 'Select a budget range.'
    if (!d.launch) err.launch = 'Select a launch window.'
  }
  if (step === 2) {
    if (!d.name.trim()) err.name = 'Enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim()))
      err.email = 'Enter a valid email address.'
  }
  return err
}
export function review(d: Draft) {
  return [
    [['Services', d.services.join(', ')]],
    [
      ['Project', d.project],
      ['Budget', d.budget],
      ['Launch', d.launch],
    ],
    [
      ['Name', d.name.trim()],
      ['Email', d.email.trim()],
      ['Location', d.country],
      ['Website', d.website.trim()],
      ['Brief', d.brief.trim()],
    ].filter(([,value])=>value),
  ]
}
export function briefText(d: Draft) {
  return [
    'Project enquiry for Aman Mishra',
    ...review(d).map((g) => g.map(([l, v]) => l + ' — ' + v).join('\n')),
  ].join('\n\n')
}

export async function copyBrief(text: string, write: (text: string) => Promise<void>) {
  try {
    await write(text)
    return true
  } catch {
    return false
  }
}
