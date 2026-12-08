/* ============================================================
   Entry point for the motion effects. Each effect only acts on
   elements that ask for it (data-fx="..."), so this one file is
   loaded on every page.
   ============================================================ */

import { initAgentSteps } from './agent-steps.js';
import { initContact } from './contact.js';
import { initDotFields } from './dot-field.js';
import { initDynamicText } from './dynamic-text.js';
import { initResumeViewer } from './resume-viewer.js';
import { initTypewriters } from './typewriter.js';

initContact();
initResumeViewer();
initDotFields();
initTypewriters();
initDynamicText();
initAgentSteps();
