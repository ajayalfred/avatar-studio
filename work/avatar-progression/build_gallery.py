"""Build one standalone HTML grid, in the manifest's generation order.

Append each new finished image to manifest.json, then run this file.
The output embeds the images and opens directly without a web server.
"""
import base64
import html
import json
import runpy
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
runpy.run_path(str(ROOT / 'scripts/generate_assets.py'), run_name='__main__')
OUTPUTS = ROOT / 'outputs'
OUTPUTS.mkdir(exist_ok=True)
def media_file(file):
    original = OUTPUTS / file
    return original if original.exists() else ROOT / 'public/media' / file


items = json.loads((Path(__file__).parent / 'manifest.json').read_text())
rotation_file = Path(__file__).parent / 'rotations.json'
rotations = json.loads(rotation_file.read_text()) if rotation_file.exists() else []
flat_directory = ROOT / 'work/flat-avatar'
flat_markup = runpy.run_path(str(flat_directory / 'build_markup.py'))['build_markup']()
(flat_directory / 'avatar.html').write_text(flat_markup)
flat_styles = (flat_directory / 'avatar.css').read_text()
flat_script = '\n'.join((flat_directory / name).read_text() for name in ['expressions.js', 'avatar.js', 'huddle.js'])
controls_script = (Path(__file__).parent / 'page-controls.js').read_text()
image_sources = {}
cells = []
for item in items:
    data = base64.b64encode(media_file(item['file']).read_bytes()).decode('ascii')
    image_sources[item['file']] = f'data:image/png;base64,{data}'
    label = html.escape(item['label'], quote=True)
    cells.append(f'''    <figure>
      <img src="data:image/png;base64,{data}" alt="{label}" width="1536" height="1536" loading="lazy">
      <figcaption>{label}</figcaption>
    </figure>''')

rotation_cells = []
for clip in rotations:
    data = base64.b64encode(media_file(clip['file']).read_bytes()).decode('ascii')
    source = items[clip['source_card'] - 1]
    label = html.escape(source['label'], quote=True)
    poster = image_sources[source['file']]
    rotation_cells.append(f'''    <figure>
      <video class="rotation" muted loop playsinline preload="none" width="768" height="768" poster="{poster}" aria-label="360 degree rotation of {label}">
        <source src="data:video/webm;base64,{data}" type="video/webm">
      </video>
      <figcaption>{label}</figcaption>
    </figure>''')

document = '''<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Omnitar Studio</title>
  <style>
'''+ (ROOT / 'src/styles.css').read_text() + '\n' + flat_styles +'''
  </style>
</head>
<body>
  <div class="tabs-row">
    <div role="tablist" aria-label="Avatar views">
      <button type="button" id="tab-images" role="tab" aria-selected="false" aria-controls="panel-images" tabindex="-1">Images</button>
      <button type="button" id="tab-rotations" role="tab" aria-selected="false" aria-controls="panel-rotations" tabindex="-1">360° rotation</button>
      <button type="button" id="tab-flat" role="tab" aria-selected="true" aria-controls="panel-flat" tabindex="0">Flat 2D</button>
    </div>
    <h1 class="app-title">Omnitar Studio</h1>
    <div class="theme-segments segmented-control" role="radiogroup" aria-label="Color theme">
      <button type="button" data-theme-choice="light" role="radio" aria-label="Light mode" aria-checked="true" tabindex="0" title="Light mode">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/></svg>
      </button>
      <button type="button" data-theme-choice="dark" role="radio" aria-label="Dark mode" aria-checked="false" tabindex="-1" title="Dark mode">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z"/></svg>
      </button>
    </div>
  </div>
  <main>
    <section id="panel-images" class="avatar-grid" role="tabpanel" aria-labelledby="tab-images" hidden>
'''+ '\n'.join(cells)+'''
    </section>
    <section id="panel-rotations" role="tabpanel" aria-labelledby="tab-rotations" hidden>
      <div class="panel-toolbar"><button type="button" id="toggle-playback">Play</button></div>
      <div class="avatar-grid">
'''+ '\n'.join(rotation_cells)+'''
      </div>
    </section>
    <section id="panel-flat" role="tabpanel" aria-labelledby="tab-flat">
'''+ flat_markup +'''
    </section>
  </main>
  <script>
'''+ flat_script +'''
  </script>
  <script>
'''+ controls_script +'''
  </script>
  <script>
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    const videos = Array.from(document.querySelectorAll('video.rotation'));
    const playback = document.getElementById('toggle-playback');
    let running = false;
    let selectedTab = 2;
    let playbackRequest = 0;

    function pauseAll() {
      playbackRequest += 1;
      videos.forEach(video => video.pause());
      running = false;
      playback.textContent = 'Play';
    }

    async function playAll(reset = false) {
      if (selectedTab !== 1 || document.hidden) return;
      const request = ++playbackRequest;
      running = true;
      playback.textContent = 'Pause';
      videos.forEach(video => {
        video.muted = true;
        if (reset && video.readyState > 0) video.currentTime = 0;
      });
      const results = await Promise.allSettled(videos.map(video => video.play()));
      if (request !== playbackRequest) return;
      if (selectedTab !== 1 || document.hidden) {
        pauseAll();
        return;
      }
      running = videos.length > 0 && results.some(result => result.status === 'fulfilled');
      playback.textContent = running ? 'Pause' : 'Play';
    }

    function selectTab(index) {
      const changed = index !== selectedTab;
      selectedTab = index;
      tabs.forEach((tab, position) => {
        const active = position === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
      });
      if (changed || index !== 1) pauseAll();
      if (window.flatAvatar) {
        if (index === 2 && !document.hidden) window.flatAvatar.activate();
        else window.flatAvatar.deactivate();
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(index));
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[next].focus();
        selectTab(next);
      });
    });

    playback.addEventListener('click', () => running ? pauseAll() : playAll());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        pauseAll();
        if (window.flatAvatar) window.flatAvatar.deactivate();
      } else if (selectedTab === 2 && window.flatAvatar) {
        window.flatAvatar.activate();
      }
    });
    selectTab(2);
  </script>
</body>
</html>
'''
target = OUTPUTS / 'avatar-progression.html'
target.write_text(document)
print(f'Saved {target} with {len(cells)} image cells, {len(rotation_cells)} click-to-play rotations, and {flat_markup.count('data-flat-avatar=')} fixed SVG avatars.')
