import { scenarios } from './scenarios.js';
import { applicationOverview } from './layouts/application-overview.js';
import { emptyState, signedOut } from './modules/entry.js';
import { shell } from './modules/shell.js';

export const data = {
  scenarios,
  pagination: { data: 'scenarios', size: 1, alias: 'scenario' },
  permalink: ({ scenario }) => `graduate-applicant-experience/${scenario.slug}/index.html`,
};

export default function ({ scenario }) {
  const root = '../../';
  const publicEntry = scenario.slug === 'signed-out';
  const heroTitle = publicEntry ? 'Your Northeastern journey starts here.' : scenario.apps ? 'Welcome back, Alex.' : 'Welcome, Alex.';
  const heroIntro = publicEntry ? 'Apply to a graduate program at Northeastern University.'
    : scenario.apps ? `Here’s where things stand with your application${scenario.apps.length > 1 ? 's' : ''}.`
    : 'Ready to start your Northeastern graduate application?';
  const content = publicEntry ? signedOut(root) : scenario.apps ? applicationOverview(scenario, root) : emptyState(root);
  return shell({ root, title: scenario.title, content, scenario, heroTitle, heroIntro });
}
