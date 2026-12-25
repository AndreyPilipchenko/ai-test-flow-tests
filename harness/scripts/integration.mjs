#!/usr/bin/env node
import {compatibilityMain} from './lib/integrations/compatibility.mjs';
const [command, ...args] = process.argv.slice(2);
if (['fetch-suite', 'fetch-story'].includes(command)) compatibilityMain(command, args);
else {console.error('Unknown command. This copy only reads trackers: use fetch-suite or fetch-story.'); process.exitCode = 1;}
