"""Create the compact offline data from the public Chinese Railway GTFS release.

Run with Python 3.10+ and Node 18+ in the same checkout:
    python work/national10/build.py work/national10/feed.zip
    python tools/national10/build.py output_gtfs.zip  # Android Gradle tree
No dependency on network access or third-party Python/Node packages.
"""
from argparse import ArgumentParser
from pathlib import Path
import hashlib
import json
import re
import subprocess
from zipfile import ZipFile

BASE = Path(__file__).resolve().parents[1]
ASSETS = BASE / 'assets'
if not ASSETS.is_dir():
    ASSETS = BASE.parent / 'app' / 'src' / 'main' / 'assets'
TAG = 'gtfs-20261215-092506'
UPDATED = '2026-12-16'  # Snapshot date recorded by Tiecheng, Asia/Shanghai
SHA = '2bf50b04a29749e5b8e28b30d9e3f086b925c5735490f1f5464705a25b003bb7'
SOURCE = 'https://github.com/wensimehrp/chinese-railway-gtfs/releases/tag/'
LIMITS = {'feed_info.txt': 4096, 'calendar_dates.txt': 4000000, 'trips.txt': 4000000,
          'stops.txt': 1000000, 'stop_times.txt': 16000000}


def main():
    ap = ArgumentParser(description=__doc__)
    ap.add_argument('zip', type=Path)
    ap.add_argument('--assets', type=Path, default=ASSETS)
    ap.add_argument('--sha256', default=SHA)
    ap.add_argument('--tag', default=TAG)
    ap.add_argument('--updated', default=UPDATED)
    args = ap.parse_args()
    digest = hashlib.sha256()
    with args.zip.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    if digest.hexdigest() != args.sha256:
        raise ValueError('archive SHA-256 differs from the expected release')
    if not re.fullmatch('gtfs-[0-9]{8}-[0-9]{6}', args.tag):
        raise ValueError('invalid release tag')
    files = {}
    with ZipFile(args.zip) as z:
        for filename, size in LIMITS.items():
            if z.namelist().count(filename) != 1 or z.getinfo(filename).file_size > size:
                raise ValueError('expected one bounded text table: ' + filename)
            files[filename] = z.read(filename).decode('utf-8-sig')
    # Reuse the app's strict parser and index validator. Archive contents are
    # passed as data over stdin, never evaluated by the JS engine.
    job = {'files': files, 'updated': args.updated, 'url': SOURCE + args.tag}
    result = subprocess.run(['node', '-e', """
const fs = require('node:fs');
const {nationalFromCSV10,createNational10}=require('./national10.js');
const job=JSON.parse(fs.readFileSync(0,'utf8'));
const feed=nationalFromCSV10(job.files,job.updated,job.url);
const checked=createNational10(feed);
console.error(JSON.stringify(checked.info),checked.stations.length);
process.stdout.write(JSON.stringify(feed));
"""], input=json.dumps(job, ensure_ascii=False).encode('utf-8'), cwd=args.assets,
                            stdout=subprocess.PIPE, check=True)
    banner = ('// Chinese Railway GTFS by wensimehrp (Jeremy Gao), CC BY 4.0.\n'
              '// https://creativecommons.org/licenses/by/4.0/ · ' + SOURCE + args.tag + '\n'
              '// Adapted fields, normalized times and compact indexes. See national10.js.\n'
              '// Source ZIP SHA-256: ' + args.sha256 + '\n')
    out = args.assets / 'gtfs10.js'
    out.write_bytes(banner.encode('utf8') + b'window.GTFS10=' + result.stdout + b';\n')
    print('gtfs10.js:', out.stat().st_size, 'bytes')


if __name__ == '__main__':
    main()
