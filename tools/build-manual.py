"""Copy the game's canonical manual PDFs. The website does not regenerate them."""
from pathlib import Path
import argparse
import shutil

site = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--source', type=Path, required=True, help="The Unity project's Manual directory, containing manual.<locale>.pdf")
args = parser.parse_args()
source = args.source.resolve()
for name in ('manual.en.pdf', 'manual.pt-BR.pdf'):
    if not (source / name).is_file():
        parser.error(f'Missing {source / name}; generate the PDFs in the game project first.')
target = site / 'public' / 'manual'
shutil.copytree(source, target, dirs_exist_ok=True)
print(f'Copied the complete manual folder from {source} to {target}')
