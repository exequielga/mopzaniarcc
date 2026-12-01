"""Read-only inventory; writes measurements, never removes project files."""
from pathlib import Path
from collections import defaultdict
import hashlib, json, subprocess, sys

root = Path(__file__).resolve().parent.parent
output = root / 'docs' / 'audit'
output.mkdir(parents=True, exist_ok=True)
label = sys.argv[1] if len(sys.argv) > 1 else 'current'
tracked = set(subprocess.check_output(['git', 'ls-files', '-z'], cwd=root).decode().split('\0')) - {''}
files, dirs, extensions = [], defaultdict(int), defaultdict(lambda: [0, 0])
directory_count = 0
for directory, children, names in __import__('os').walk(root):
    directory_count += len(children)
    for name in names:
        p = Path(directory) / name
        if p.is_symlink():
            continue
        rel, size = p.relative_to(root).as_posix(), p.stat().st_size
        files.append({'path': rel, 'bytes': size, 'tracked': rel in tracked})
        extensions[p.suffix.lower() or '(none)'][0] += 1
        extensions[p.suffix.lower() or '(none)'][1] += size
        for parent in p.relative_to(root).parents:
            if parent.as_posix() != '.':
                dirs[parent.as_posix()] += size

def total(prefix):
    return sum(f['bytes'] for f in files if f['path'].startswith(prefix + '/'))

graphics = {'.png', '.webp', '.svg', '.jpg', '.jpeg', '.gif'}
audio = {'.wav', '.mp3', '.ogg'}
report = {
    'label': label, 'totalBytes': sum(f['bytes'] for f in files),
    'fileCount': len(files), 'directoryCount': directory_count,
    'trackedBytes': sum(f['bytes'] for f in files if f['tracked']),
    'trackedFileCount': sum(f['tracked'] for f in files),
    'untrackedBytesExcludingGit': sum(f['bytes'] for f in files if not f['tracked'] and not f['path'].startswith('.git/')),
    'publicBytes': total('public'), 'distBytes': total('dist'),
    'nodeModulesBytes': total('node_modules'), 'gitBytes': total('.git'),
    'graphicsBytes': sum(f['bytes'] for f in files if f['path'].startswith(('public/', 'art-source/', 'referencias/')) and Path(f['path']).suffix.lower() in graphics),
    'audioBytes': sum(f['bytes'] for f in files if f['path'].startswith(('public/', 'art-source/')) and Path(f['path']).suffix.lower() in audio),
    'archiveBytesOutsideGitAndDependencies': sum(f['bytes'] for f in files if Path(f['path']).suffix.lower() in {'.zip', '.rar', '.7z'} and not f['path'].startswith(('.git/', 'node_modules/'))),
    'top30Files': sorted(files, key=lambda f: -f['bytes'])[:30],
    'top20Directories': sorted(dirs.items(), key=lambda d: -d[1])[:20],
    'extensions': dict(sorted(extensions.items(), key=lambda d: -d[1][1])),
    'over50MB': [f for f in files if f['bytes'] > 50_000_000],
    'over100MB': [f for f in files if f['bytes'] > 100_000_000],
}
(output / f'{label}.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
(output / f'{label}-files.json').write_text(json.dumps(files, indent=2), encoding='utf-8')
if label == 'before':
    groups = defaultdict(list)
    for f in files:
        if f['path'].startswith(('public/', 'art-source/', 'referencias/')):
            digest = hashlib.sha256((root / f['path']).read_bytes()).hexdigest()
            f['sha256'] = digest
            groups[digest].append(f['path'])
    (output / 'asset-hashes.json').write_text(json.dumps([f for f in files if 'sha256' in f], indent=2), encoding='utf-8')
    (output / 'duplicates.json').write_text(json.dumps([v for v in groups.values() if len(v) > 1], indent=2), encoding='utf-8')
print(json.dumps({k: v for k, v in report.items() if not isinstance(v, (dict, list))}, indent=2))
