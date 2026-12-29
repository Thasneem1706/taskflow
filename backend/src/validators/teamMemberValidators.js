import { z } from 'zod';
import { OBJECT_ID } from './common.js';

const text = (label) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(80, `${label} must be at most 80 characters`);

export const createTeamMemberSchema = z.strictObject({
  name: text('Name'),
  email: z
    .string({ error: 'Email is required' })
    .trim()
    .toLowerCase()
    .min(1, { error: 'Email is required', abort: true })
    .max(254, 'Email must be at most 254 characters')
    .pipe(z.email('Enter a valid email address')),
  role: text('Role'),
  department: text('Department'),
  location: z
    .string('Location must be text')
    .trim()
    .max(80, 'Location must be at most 80 characters')
    .optional(),
});

export const updateTeamMemberSchema = createTeamMemberSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');

export const teamMemberIdSchema = z.object({
  id: z.string().regex(OBJECT_ID, 'Invalid team member id'),
});
