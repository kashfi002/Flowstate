// =============================================================
// Workflow templates: one-click starters.
// A template is plain data. `action.remind` (instead of a fixed date)
// names a quick pick from utils/reminder.js, so a template made today
// always gets a reminder time that is still in the future.
// =============================================================

export const TEMPLATES = [
  {
    id: 'creator-queue-video',
    name: 'Creator: queue a video',
    audience: 'Creator',
    icon: 'clapperboard',
    description: 'Tidy a video idea, tag it, set a Friday reminder and add it to My Tasks.',
    trigger: 'manual',
    sample: {
      title: '  behind the scenes of my studio setup ',
      description: 'Film and edit this week, post on Friday night',
    },
    actions: [
      { type: 'trimSpaces' },
      { type: 'titleCase' },
      { type: 'addHashtags', config: { tags: 'video, content' } },
      { type: 'setReminder', remind: 'Friday 9 PM' },
      { type: 'createTask' },
    ],
  },
  {
    id: 'student-after-lecture',
    name: 'Student: after-lecture note',
    audience: 'Student',
    icon: 'graduation',
    description: 'Turn a lecture note into a tagged review task due tomorrow morning.',
    trigger: 'manual',
    sample: {
      title: 'web programming lecture: react state and props',
      description: 'Redo the counter example and read chapter 4',
    },
    actions: [
      { type: 'trimSpaces' },
      { type: 'titleCase' },
      { type: 'addPrefix', config: { prefix: 'Review: ' } },
      { type: 'addHashtags', config: { tags: 'lecture, study' } },
      { type: 'setReminder', remind: 'Tomorrow 9 AM' },
      { type: 'createTask' },
    ],
  },
  {
    id: 'meeting-follow-up',
    name: 'Meeting follow-up',
    audience: 'Work',
    icon: 'users',
    description: 'When a meeting record arrives, label it, remind you tomorrow and create a task.',
    trigger: 'newRecord',
    sample: {
      title: 'Follow up with design team',
      description: 'Send the revised mockups by Friday',
    },
    actions: [
      { type: 'addPrefix', config: { prefix: '[Meeting] ' } },
      { type: 'showNotification', config: { message: 'Follow-up needed: {title}' } },
      { type: 'setReminder', remind: 'Tomorrow 9 AM' },
      { type: 'createTask' },
    ],
  },
  {
    id: 'grocery-list',
    name: 'Grocery reminder',
    audience: 'Home',
    icon: 'cart',
    description: 'Clean up a shopping note and add it to My Tasks so you do not forget it.',
    trigger: 'newRecord',
    sample: {
      title: 'buy milk and eggs',
      description: 'Pick up on the way home',
    },
    actions: [
      { type: 'trimSpaces' },
      { type: 'titleCase' },
      { type: 'addHashtags', config: { tags: 'shopping' } },
      { type: 'createTask' },
    ],
  },
  {
    id: 'blog-post-slug',
    name: 'Blog post: URL slug',
    audience: 'Creator',
    icon: 'link',
    description: 'Clean a post title and turn it into a URL-friendly slug.',
    trigger: 'manual',
    sample: {
      title: '  10 Tips for Better   Study Habits! ',
      description: 'Draft for the student blog',
    },
    actions: [
      { type: 'trimSpaces' },
      { type: 'makeSlug' },
      { type: 'showNotification', config: { message: 'Slug ready: {title}' } },
    ],
  },
  {
    id: 'social-post',
    name: 'Social post helper',
    audience: 'Creator',
    icon: 'megaphone',
    description: 'Polish a caption, add hashtags and show a ready-to-post message.',
    trigger: 'manual',
    sample: {
      title: 'new tutorial is live',
      description: 'Link in bio',
    },
    actions: [
      { type: 'trimSpaces' },
      { type: 'titleCase' },
      { type: 'addHashtags', config: { tags: 'tutorial, learning, coding' } },
      { type: 'showNotification', config: { message: 'Ready to post: {title}' } },
    ],
  },
];

export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id);
