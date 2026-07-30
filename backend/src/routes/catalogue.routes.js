import { Router } from 'express';
import { getSkillCatalogue, riasecCatalogue, industries, educationLevels } from '../data/catalogue.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    skills: getSkillCatalogue(),
    riasec: riasecCatalogue,
    industries,
    educationLevels,
  });
});

export default router;
