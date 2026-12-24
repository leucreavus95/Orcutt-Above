"""Records every explanation in one voice. A line used on several worksheets is made, and paid for, once.

    python3 tools/fix/record.py <coach folder> --count                          how much there is to say; records nothing
    ELEVENLABS_API_KEY=... python3 tools/fix/record.py <coach folder> --voice elevenlabs:<voice id>
    ... --only G7U5L1,G7U5L1X                                                   just these worksheets

If it stops partway, run the same command again: finished lines are kept in <coach folder>/lines.
A worksheet's old recording stays until its new one is complete.
"""
import argparse, glob, json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE + '/../lesson')
from narrate import read_cue


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('coach')
    ap.add_argument('--voice', default='kokoro:am_michael')
    ap.add_argument('--model', default='eleven_multilingual_v2')
    ap.add_argument('--only', help='worksheet ids with commas between them')
    ap.add_argument('--count', action='store_true')
    a = ap.parse_args()
    only = set(a.only.split(',')) if a.only else None
    files = [f for f in sorted(glob.glob(a.coach + '/*.json')) if not only or os.path.basename(f)[:-5] in only]
    if not files or only and len(files) < len(only):
        sys.exit('No explanations found for: ' + (', '.join(sorted(only - {os.path.basename(f)[:-5] for f in files})) if only else a.coach))

    if a.count:
        lines = {(text, *places) for f in files for s in json.load(open(f))['steps']
                 for text, places in (read_cue(c) for c in s['cues'] if not isinstance(c, dict))}
        print(f'{len(files)} worksheets, {len(lines)} different lines, {sum(len(l[0]) for l in lines):,} characters')
        return

    kept = os.path.abspath(a.coach + '/lines')
    os.makedirs(kept, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for n, f in enumerate(files, 1):
            sheet = os.path.basename(f)[:-5]
            made, home = f'{tmp}/{sheet}.audio', f'{a.coach}/{sheet}.audio'
            os.makedirs(made)
            os.symlink(kept, made + '/lines')
            shutil.copyfile(f, f'{tmp}/{sheet}.json')
            r = subprocess.run([sys.executable, HERE + '/../lesson/narrate.py', f'{tmp}/{sheet}.json', '--voice', a.voice, '--model', a.model],
                               stdout=subprocess.PIPE, text=True)
            if r.returncode:
                sys.exit(f'Stopped at {sheet}, {n - 1} of {len(files)} done. Run the same command again to go on.')
            os.makedirs(home, exist_ok=True)
            for name in os.listdir(made):
                if name != 'lines':
                    shutil.copyfile(f'{made}/{name}', f'{home}/{name}')
            print(f'{n}/{len(files)} {sheet}: {r.stdout.strip().splitlines()[-1].split(": ", 1)[1]}', flush=True)


if __name__ == '__main__':
    main()
