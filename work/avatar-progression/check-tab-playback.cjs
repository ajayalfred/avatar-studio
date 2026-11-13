const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');

class Element {
  constructor(attributes = {}) { this.attributes = attributes; this.events = {}; this.hidden = false; }
  getAttribute(name) { return this.attributes[name]; }
  setAttribute(name, value) { this.attributes[name] = value; }
  addEventListener(name, callback) { this.events[name] = callback; }
  focus() { this.focused = true; }
  click() { return this.events.click(); }
}
const panels = Object.fromEntries(['images', 'rotations', 'flat'].map(name => [`panel-${name}`, new Element()]));
const tabs = ['images', 'rotations', 'flat'].map(name => new Element({'aria-controls': `panel-${name}`}));
const playback = new Element();
let playCalls = 0;
let flatActive = false;
const videos = Array.from({length: 3}, () => ({
  paused: true, readyState: 4, currentTime: 0,
  play() { playCalls += 1; this.paused = false; return Promise.resolve(); },
  pause() { this.paused = true; }
}));
const documentEvents = {};
const document = {
  hidden: false,
  querySelectorAll(selector) { return selector === '[role="tab"]' ? tabs : videos; },
  getElementById(id) { return id === 'toggle-playback' ? playback : panels[id]; },
  addEventListener(name, callback) { documentEvents[name] = callback; }
};
const window = {flatAvatar: {
  activate() { flatActive = true; },
  deactivate() { flatActive = false; }
}};
const html=fs.readFileSync(__dirname + '/../../outputs/avatar-progression.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
vm.runInNewContext(scripts.at(-1)[1], {document, window, Promise});

(async () => {
  assert.equal(playCalls, 0, 'Loading the page must not play videos');
  assert.equal(flatActive, true, 'The new flat-avatar tab opens initially');
  tabs[1].click();
  assert.equal(playCalls, 0, 'Entering tab 2 must not autoplay');
  assert.equal(flatActive, false, 'Leaving tab 3 must stop its animation loop');
  assert.equal(playback.textContent, 'Play');
  await playback.click();
  assert.equal(playCalls, 3, 'Play starts the three finished videos');
  assert.equal(playback.textContent, 'Pause');
  tabs[2].click();
  assert(videos.every(video => video.paused), 'Leaving tab 2 pauses all videos');
  tabs[1].click();
  assert.equal(playCalls, 3, 'Returning to tab 2 still requires a Play click');
  await playback.click();
  document.hidden = true;
  documentEvents.visibilitychange();
  assert(videos.every(video => video.paused), 'Hidden documents cannot keep playing');
  document.hidden = false;
  documentEvents.visibilitychange();
  assert.equal(playCalls, 6, 'Document visibility must not resume videos');
  console.log('Passed: load, tab entry and re-entry never autoplay; Play alone starts videos; tab exit and document hiding pause them.');
})().catch(error => { console.error(error); process.exitCode = 1; });
