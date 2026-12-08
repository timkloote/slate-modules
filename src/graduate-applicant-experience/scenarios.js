import { readFileSync } from 'node:fs';

const applications = JSON.parse(readFileSync(new URL('./applications.json', import.meta.url), 'utf8'));
const [align, engineering, conditional, analytics, artificialIntelligence] = applications;
const admitted = {
  ...conditional,
  status: 'Congratulations! You’re in.',
  detail: 'Let’s get you ready for Northeastern.',
  tasks: ['Review your admission letter', 'Review your financial award, if applicable', 'Arrange for final official transcripts', 'Submit verified test scores, if required', 'Review your enrollment agreement, if applicable', 'Confirm your enrollment'],
  statuses: [['Admission decision', 'Admitted', true], ['Financial award', 'Available', true], ['Final official transcripts', 'Awaiting receipt'], ['Final review of academic credentials', 'Pending'], ['Enrollment confirmation', 'Pending']],
  decision: { title: 'Your admission offer', actions: ['View official admission letter', 'View financial award letter'] },
};
const redirected = {
  ...align,
  status: 'Your admission decision is available.',
  detail: 'We encourage you to consider another program.',
  stage: 3,
  redirect: true,
  tasks: ['Review your admission decision', 'Explore the recommended program', 'Submit a new application, if interested'],
  statuses: [['Admission decision', 'Issued', true]],
  decision: {
    title: 'Your admission decision',
    intro: 'We’re unable to offer you admission to the MS in Computer Science – Align program.',
    actions: ['View official decision letter'],
  },
};

export const scenarios = [
  { slug: 'signed-out', title: 'Signed out', description: 'Create an account or return to an application.', image: 'tree-lined-walk.jpg' },
  { slug: 'no-applications', title: 'No applications', description: 'Start a first application and explore graduate programs.', image: 'campus-walk.jpg' },
  { slug: 'awaiting-materials', title: 'Awaiting materials', description: 'Review a submitted application and its outstanding materials.', image: 'atrium-study.jpg', apps: [align] },
  { slug: 'conditional-admission', title: 'Conditional admission', description: 'Switch among three applications and review a conditional offer.', image: 'team-presentation.jpg', apps: [align, engineering, conditional], active: 2 },
  { slug: 'credential-evaluation', title: 'Foreign Credential Evaluation', description: 'Browse five applications and inspect the international requirements card.', image: 'robotics-project.jpg', apps: [engineering, analytics, artificialIntelligence, align, conditional] },
  { slug: 'admitted', title: 'Admitted', description: 'Find the official offer, financial award, and enrollment tasks.', image: 'lounge-discussion.jpg', apps: [admitted] },
  { slug: 'alternative-program', title: 'Alternative program', description: 'Review a decision and explore a suggested program.', image: 'window-table-meeting.jpg', apps: [redirected] },
];
