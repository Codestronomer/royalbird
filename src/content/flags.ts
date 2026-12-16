/**
 * Prototype switches. Flip when the underlying content is ready.
 */

/**
 * Journal posts currently use stock photos and other publishers' characters
 * (Spider-Man, Iron Man, Doctor Doom). Keep this false until each post has
 * studio-owned, credited imagery (direction.md §8.5). When false, journal
 * pages are text-only.
 */
export const SHOW_POST_IMAGES = false;

/**
 * Cover → issue-page shared-element transition (plans/006, spike). When false,
 * cover links navigate plainly. The spike ships only if it proves reliable;
 * flip to false to turn the transition off without reverting the code.
 */
export const ENABLE_COVER_TRANSITION = true;
