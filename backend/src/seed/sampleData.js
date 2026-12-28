import { dayFromToday } from '../utils/dates.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// `due`, `created` and `updated` are offsets in days from the moment of seeding.
const tasks = [
  { title: 'Fix checkout failure on expired cards', description: 'Customers with an expired saved card see a blank page instead of an error. Show the decline reason and let them pick another payment method.', status: 'in-progress', priority: 'urgent', due: 1, created: 4, updated: 0.1 },
  { title: 'Renew SSL certificate for the API domain', description: 'The current certificate expires soon. Renew it, deploy it to both load balancers and confirm that auto-renewal is switched on.', status: 'todo', priority: 'urgent', due: -1, created: 9, updated: 3 },
  { title: 'Write release notes for version 2.4', description: 'Cover the new export options, the faster search and the four bug fixes. Keep it under one page.', status: 'in-review', priority: 'medium', due: 2, created: 6, updated: 0.4 },
  { title: 'Redesign the onboarding checklist', description: 'Half of new accounts stop at step three. Cut the checklist from seven steps to four and move the optional steps into settings.', status: 'in-progress', priority: 'high', due: 6, created: 12, updated: 1 },
  { title: 'Add CSV export to the reports page', description: 'Export should respect the active filters and include column headers. Limit a single export to 50,000 rows.', status: 'done', priority: 'medium', due: -3, created: 18, updated: 4 },
  { title: 'Investigate slow search queries', description: 'Searches over large workspaces take more than two seconds. Check the query plans and add the missing indexes.', status: 'in-review', priority: 'high', due: -2, created: 11, updated: 0.8 },
  { title: 'Update the privacy policy page', description: 'Legal sent revised wording for the data retention section. Replace the old text and update the effective date.', status: 'todo', priority: 'medium', due: 10, created: 5, updated: 5 },
  { title: 'Set up nightly database backups', description: 'Store 30 days of backups in a separate region and run a test restore before closing this task.', status: 'done', priority: 'high', due: -6, created: 21, updated: 7 },
  { title: 'Prepare customer interview questions', description: 'Draft ten open questions about how teams plan their week. The interviews run 30 minutes each.', status: 'todo', priority: 'low', due: 14, created: 3, updated: 3 },
  { title: 'Remove unused feature flags', description: 'Eleven flags have been fully rolled out for more than three months. Delete the flags and the old code paths.', status: 'todo', priority: 'low', due: null, created: 15, updated: 15 },
  { title: 'Improve keyboard navigation in menus', description: 'Arrow keys should move between items, Escape should close the menu, and focus should return to the button that opened it.', status: 'in-progress', priority: 'medium', due: 4, created: 8, updated: 2 },
  { title: 'Archive the old marketing site', description: 'Take a static copy, redirect the remaining links to the new site and shut the server down.', status: 'done', priority: 'low', due: -10, created: 30, updated: 11 },
];

/** Fixed ids let the seeder recognise its own records. */
export function buildSampleTasks() {
  const now = Date.now();
  return tasks.map(({ due, created, updated, ...task }, index) => ({
    _id: `5eed00000000000000000${String(index + 1).padStart(3, '0')}`,
    ...task,
    dueDate: due === null ? null : dayFromToday(due),
    createdAt: new Date(now - created * DAY_MS),
    updatedAt: new Date(now - updated * DAY_MS),
  }));
}

const joined = (day) => ({ createdAt: new Date(day), updatedAt: new Date(day) });

export const sampleTeamMembers = [
  { name: 'Amara Okafor', email: 'amara.okafor@example.com', role: 'Product Manager', department: 'Product', location: 'Lagos', ...joined('2024-02-12') },
  { name: 'Daniel Reyes', email: 'daniel.reyes@example.com', role: 'Backend Engineer', department: 'Engineering', location: 'Madrid', ...joined('2024-05-20') },
  { name: 'Mei Tanaka', email: 'mei.tanaka@example.com', role: 'Product Designer', department: 'Design', location: 'Osaka', ...joined('2024-09-02') },
  { name: 'Priya Nair', email: 'priya.nair@example.com', role: 'Frontend Engineer', department: 'Engineering', location: 'Kochi', ...joined('2025-01-13') },
  { name: 'Tom Lindqvist', email: 'tom.lindqvist@example.com', role: 'QA Engineer', department: 'Engineering', location: 'Stockholm', ...joined('2025-06-09') },
];
