"""Restore the selected photo assets from the recorded source manifest."""
import concurrent.futures, json, subprocess
from pathlib import Path
records = json.loads(Path('docs/photo-sources.json').read_text())
def download(record):
    destination = Path('frontend/public') / record['local'].lstrip('/')
    destination.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['curl', '-fsSL', '--retry', '2', '--max-time', '40', record['image'], '-o', str(destination)], check=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(download, records))
print('Downloaded', len(records), 'photos')
