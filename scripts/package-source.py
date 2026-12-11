"""Create a portable project ZIP without Git metadata, credentials or local records."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[2]
project = root / 'website'
files = []
for folder in ('worker', 'scripts', 'drizzle', '.openai', 'docs'):
    files.extend(path for path in (project / folder).rglob('*') if path.is_file())
files.extend(project / name for name in ('package.json', 'README.md', '.gitignore', '.env.example'))
files.extend(root / name for name in ('README.md', 'START-PREVIEW.cmd', 'BUILD-AND-TEST.cmd', 'SETUP-HANDOFF.txt', 'VERIFICATION.txt', 'ASSET-NOTES.txt', 'FIRST-FIVE-STATUS.txt'))
target = root / 'website-source.zip'
with ZipFile(target, 'w', compression=ZIP_DEFLATED) as archive:
    for path in files:
        archive.write(path, path.relative_to(root))
with ZipFile(target) as archive:
    names = set(archive.namelist())
    assert 'website/worker/index.js' in names
    assert 'website/.openai/hosting.json' in names
    assert 'START-PREVIEW.cmd' in names
    assert not any('/.git/' in name or '/.local/' in name for name in names)
print(f'Created {target} ({len(names)} files)')
