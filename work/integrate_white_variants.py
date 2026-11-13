"""Append the six transparency experiments and rebuild the white gallery."""
from pathlib import Path
import json
import shutil
import runpy

ROOT=Path(__file__).resolve().parents[1]
OUTPUTS=ROOT/'outputs'
manifest_path=ROOT/'work/avatar-progression/manifest.json'
items=json.loads(manifest_path.read_text())
new=[]
for report,source_cell in [('gummy-transparency',9),('pearl-transparency',10)]:
    variants=json.loads((ROOT/'work'/report/'variants.json').read_text())
    assert len(variants)==3, f'{report} is not finished'
    for i,item in enumerate(variants,1):
        filename=item.get('filename',item.get('file'))
        source=OUTPUTS/filename
        assert source.is_file(),source
        label=item['label'].removeprefix('G — ').removeprefix('H — ')
        new.append((source.stat().st_mtime_ns,source,source_cell,i,label))

# Parallel render completion determines the next progression cell.
for _,source,source_cell,index,label in sorted(new):
    if any(item.get('source_variant')==source.name for item in items):
        continue
    number=len(items)+1
    relative=f'avatar-progression/{number:02d}-{source.name}'
    shutil.copyfile(source,OUTPUTS/relative)
    items.append({
        'file':relative,
        'label':f'{number:02d} · {source_cell}{chr(64+index)} — {label}',
        'source_cell':source_cell,
        'source_variant':source.name
    })
manifest_path.write_text(json.dumps(items,indent=2)+'\n')
runpy.run_path(str(ROOT/'work/avatar-progression/build_gallery.py'),run_name='__main__')
print(f'Integrated {len(items)} cells; original ten plus six transparency variants.')
