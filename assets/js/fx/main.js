/* ============================================================
   Entry point for the motion effects. Each effect only acts on
   elements that ask for it (data-fx="..."), so this one file is
   loaded on every page.
   ============================================================ */

import { initAgentSteps } from './agent-steps.js';
import { initClips } from './clip.js';
import { initContact } from './contact.js';
import { initDotFields } from './dot-field.js';
import { initDynamicText } from './dynamic-text.js';
import { initToc } from './toc.js';
import { initTypewriters } from './typewriter.js';

initContact();
initDotFields();
initTypewriters();
initDynamicText();
initAgentSteps();
initClips();
initToc();
