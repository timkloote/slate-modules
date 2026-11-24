import libraryPage from './modules-index.11ty.js';
import { simulatorNavigation } from '../scripts/simulator-navigation.js';

export const data = { permalink: 'module-demos/index.html' };

export default function () {
  return libraryPage()
    .replace('<title>Module library — Slate simulator</title>', '<title>Module demos — Slate simulator</title>')
    .replace(/<header class="sim-bar">[\s\S]*?<\/header>/, simulatorNavigation('Module demos'))
    .replace('class="module-library"', 'class="module-library module-demos"')
    .replace('One module at a time.', 'Explore module variants.')
    .replace('Compare the original and modern versions, then find other modules that share their classes.', 'Choose a module, then switch between related variants from across portal views. Active and inactive modules are included, independent of view filters.')
    .replace('<p id="module-identity"', '<div class="module-demo-picker"><label for="module-variant">Module variant</label><select id="module-variant"></select><p class="sim-hint">Variants share a component class or module name. Each option retains its portal view and module ID for feedback.</p></div><p id="module-identity"');
}
