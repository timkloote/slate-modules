import { applicationPanel } from '../modules/application.js';
import { applicationSelector } from '../modules/application-selector.js';

export function applicationOverview(scenario, root) {
  const { apps, image, active = 0 } = scenario;
  return `<div class="gae-application-workspace">
  ${applicationSelector(apps, active)}
  <div class="gae-application-content">
    ${apps.map((app, index) => applicationPanel(app, index === active, root, app.international ? 'robotics-project.jpg' : image)).join('')}
  </div>
</div>`;
}
