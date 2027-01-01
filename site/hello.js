// A message for developers who open the browser console.
const RED = 'color:#fff;background:#c8102e;font:700 14px/1.6 system-ui,sans-serif;padding:4px 10px;border-radius:4px';
const TEXT = 'font:13px/1.6 system-ui,sans-serif';
const LINK = 'font:600 13px/1.6 system-ui,sans-serif;color:#c8102e';

console.log('%c✚ Grüezi, curious developer!', RED);
console.log(
  '%cYou opened the console, so you are my kind of person.\n' +
    'These games run on one small k3s server, built with Terraform and deployed by Argo CD from Git.',
  TEXT
);
console.log('%cHow it is made: %chttps://helvetigames.ch/projects/platform.html', TEXT, LINK);
console.log('%cAll the code: %chttps://github.com/MartinSalm', TEXT, LINK);
console.log('%cHiring for DevOps, platform or Java work? I would love to hear from you.', TEXT);
