"""Package portable React sources, local media, tests, and the agent handoff."""
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUTS = ROOT / 'outputs'
OUTPUTS.mkdir(exist_ok=True)
archive = OUTPUTS / 'avatar-studio-react.zip'
paths = []
for directory in ['src', 'public', 'scripts', 'tests', 'docs', 'packages', 'examples']:
    paths += [path for path in (ROOT / directory).rglob('*') if path.is_file() and not {'__pycache__', 'dist', 'node_modules'}.intersection(path.parts)]
paths += [ROOT / name for name in ['AGENTS.md', 'README.md', 'package.json', 'package-lock.json', '.npmrc', '.gitignore', 'index.html', 'vite.config.js']]
paths += [ROOT / 'work/character-baseline.json']
paths += [ROOT / 'work/flat-avatar' / name for name in ['build_markup.py', 'preview.svg', 'star-points.json', 'avatar.css', 'avatar.html', 'avatar.js', 'expressions.js', 'huddle.js', 'check-mouth-look.cjs', 'check-auto-faces.cjs']]
paths += [ROOT / 'work/avatar-progression' / name for name in ['manifest.json', 'rotations.json', 'build_gallery.py', 'page-controls.js', 'check-page-controls.cjs', 'check-tab-playback.cjs']]
with zipfile.ZipFile(archive, 'w', compression=zipfile.ZIP_DEFLATED) as package:
    for path in sorted(set(paths)):
        package.write(path, Path('avatar-studio') / path.relative_to(ROOT))
shutil.copy2(ROOT / 'docs/SVG_AVATAR_ANIMATION.md', OUTPUTS / 'avatar-animation-guide.md')
print(f'Packaged {len(set(paths))} files: {archive} ({archive.stat().st_size / 1024**2:.1f} MB)')
