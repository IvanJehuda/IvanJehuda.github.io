/* Layout numbers shared by a section (server) and its painted scene (client). */
/* Each big section slides this far up over the one before it. Its top is transparent and
   a row of whole clouds sits across the join, so no canvas edge ever shows as a line. */
export const SEAM = 200;
export const SKILLS_WALL = 120; // px of cloud between the Journey's meadow and the Skills meadow
export const LANDING_HORIZON = 0.58; // the contact scene's horizon, as a fraction of its height
