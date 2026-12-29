import { Router } from 'express';
import * as teamMemberController from '../controllers/teamMemberController.js';
import { validate } from '../middleware/validate.js';
import {
  createTeamMemberSchema,
  teamMemberIdSchema,
  updateTeamMemberSchema,
} from '../validators/teamMemberValidators.js';

const router = Router();

router.get('/', teamMemberController.listTeamMembers);
router.post('/', validate({ body: createTeamMemberSchema }), teamMemberController.createTeamMember);
router.patch(
  '/:id',
  validate({ params: teamMemberIdSchema, body: updateTeamMemberSchema }),
  teamMemberController.updateTeamMember,
);
router.delete('/:id', validate({ params: teamMemberIdSchema }), teamMemberController.deleteTeamMember);

export default router;
