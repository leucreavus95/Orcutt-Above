#!/usr/bin/env python3
"""Makes the voice for a digital lesson, and the moment of every pen mark.

    python3 tools/lesson/narrate.py <lesson.json>                      stand-in voice, free, runs on this computer
    ELEVENLABS_API_KEY=... python3 tools/lesson/narrate.py <lesson.json> --voice elevenlabs:<voice id>

Writes <lesson>.audio/<page>.mp3 and <lesson>.audio/timing.json next to the lesson. Every spoken line is kept in
<lesson>.audio/lines, so after an edit only the changed lines are made (and paid for) again.

The stand-in needs: pip install kokoro-onnx soundfile   and ffmpeg. Its model (Kokoro, Apache 2.0) downloads once.
Never put the audio in this repository: it is public, and so would be the teacher's voice.
"""
import argparse, base64, hashlib, json, os, re, subprocess, sys, urllib.error, urllib.request
import numpy as np

RATE = 24000
GAP = 0.5          # quiet after each line, in seconds
MODEL = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/main/'
CACHE = os.path.expanduser('~/.cache/lesson-voice')
MARK = re.compile(r'\{([^{}]+)\}')


def read_cue(cue):
    """The same reading as readCue in lesson-rules.js: the words said, and each mark with its place in them."""
    raw, at, last = '', [], 0
    for m in MARK.finditer(cue):
        raw = (raw + cue[last:m.start()]).rstrip() + ' ' if (raw + cue[last:m.start()]).strip() else ''
        last = m.end()
        at.append(len(raw))
    raw += cue[last:]
    out, place = '', []
    for ch in raw:
        place.append(len(out))
        if not (ch == ' ' and (not out or out.endswith(' '))):
            out += ch
    place.append(len(out))
    return out.rstrip(), [place[a] for a in at]


def fetch(name):
    path = os.path.join(CACHE, name)
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        print('Downloading', name, file=sys.stderr)
        urllib.request.urlretrieve(MODEL + name, path + '.part')
        os.replace(path + '.part', path)
    return path


class Kokoro:
    """The stand-in voice. Its model also says how long each sound lasts, which gives the pen its timing."""

    def __init__(self, name):
        import onnxruntime
        from kokoro_onnx.tokenizer import Tokenizer
        self.key = f'kokoro:{name}'
        self.words = Tokenizer()
        self.vocab = json.load(open(fetch('tokenizer.json')))['model']['vocab']
        self.voice = np.fromfile(fetch(f'voices/{name}.bin'), np.float32).reshape(-1, 1, 256)
        self.net = onnxruntime.InferenceSession(fetch('onnx/model.onnx'))

    def sounds(self, text):
        return [c for c in self.words.phonemize(text, 'en-us') if c in self.vocab]

    def say(self, text, places, before, after):
        s = self.sounds(text)
        ids = [0] + [self.vocab[c] for c in s] + [0]
        if len(ids) > 510:
            raise SystemExit(f'This line is too long for one breath, split it: {text}')
        wave, frames = self.net.run(None, {
            'input_ids': np.array([ids], np.int64), 'style': self.voice[len(s)], 'speed': np.array([0.95], np.float32)})
        ends = np.cumsum(frames[0]) / frames[0].sum() * wave.shape[-1] / RATE
        # a mark sits after as many sounds as the words before it make
        return wave[0], [float(ends[min(len(self.sounds(text[:p])) if p else 0, len(ends) - 1)]) for p in places]


class ElevenLabs:
    """The teacher's own cloned voice."""

    def __init__(self, voice, model):
        self.voice, self.model, self.key = voice, model, f'elevenlabs:{voice}:{model}'
        self.token = os.environ.get('ELEVENLABS_API_KEY') or sys.exit('Set ELEVENLABS_API_KEY first.')
        self.host = os.environ.get('ELEVENLABS_URL', 'https://api.elevenlabs.io')

    def say(self, text, places, before, after):
        body = {'text': text, 'model_id': self.model, 'previous_text': before, 'next_text': after}
        req = urllib.request.Request(
            f'{self.host}/v1/text-to-speech/{self.voice}/with-timestamps?output_format=mp3_44100_128',
            json.dumps(body).encode(), {'xi-api-key': self.token, 'Content-Type': 'application/json'})
        try:
            got = json.load(urllib.request.urlopen(req, timeout=120))
        except urllib.error.HTTPError as e:
            sys.exit(f'ElevenLabs refused ({e.code}): {e.read().decode(errors="replace")[:300]}')
        wave = ffmpeg(['-i', 'pipe:0', '-f', 'f32le', '-ac', '1', '-ar', str(RATE), 'pipe:1'], base64.b64decode(got['audio_base64']))
        starts = got['alignment']['character_start_times_seconds']
        return np.frombuffer(wave, np.float32), [starts[min(p, len(starts) - 1)] for p in places]


def ffmpeg(args, data):
    return subprocess.run(['ffmpeg', '-v', 'error', *args], input=data, stdout=subprocess.PIPE, check=True).stdout


def trim(wave, marks):
    """Cuts the silence at both ends and brings every line to the same loudness."""
    loud = np.flatnonzero(np.abs(wave) > 0.01)
    if not len(loud):
        return wave, marks
    a, b = max(0, loud[0] - RATE // 20), min(len(wave), loud[-1] + RATE // 8)
    cut = wave[a:b]
    level = np.sqrt(np.mean(cut[np.abs(cut) > 0.01] ** 2))
    return np.clip(cut * min(0.12 / level, 0.97 / np.abs(cut).max()), -1, 1), [max(0, m - a / RATE) for m in marks]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('lesson')
    ap.add_argument('--voice', default='kokoro:am_michael', help='kokoro:<name> or elevenlabs:<voice id>')
    ap.add_argument('--model', default='eleven_multilingual_v2', help='ElevenLabs model')
    a = ap.parse_args()
    lesson = json.load(open(a.lesson))
    kind, name = a.voice.split(':', 1)
    voice = Kokoro(name) if kind == 'kokoro' else ElevenLabs(name, a.model)
    out = re.sub(r'\.json$', '', a.lesson) + '.audio'
    os.makedirs(out + '/lines', exist_ok=True)
    timing, made, total = {}, 0, 0
    for step in lesson.get('steps', []):
        lines = [None if isinstance(c, dict) else read_cue(c) for c in step['cues']]
        said = [l[0] if l else '' for l in lines]
        parts, cues, now = [], [], 0.0
        for i, line in enumerate(lines):
            if not line:
                cues.append(None)
                continue
            text, places = line
            key = hashlib.sha256(json.dumps([voice.key, text, places]).encode()).hexdigest()[:20]
            keep = f'{out}/lines/{key}'
            if not os.path.exists(keep + '.npz'):
                wave, marks = trim(*voice.say(text, places, ' '.join(said[max(0, i - 2):i]), ' '.join(said[i + 1:i + 2])))
                np.savez_compressed(keep + '.npz', wave=(wave * 32767).astype(np.int16), marks=marks)
                made += 1
            got = np.load(keep + '.npz')
            wave, marks = got['wave'], got['marks'].tolist()
            cues.append({'at': round(now, 3), 'dur': round(len(wave) / RATE, 3), 'marks': [round(m, 3) for m in marks]})
            parts += [wave, np.zeros(int(GAP * RATE), np.int16)]
            now += len(wave) / RATE + int(GAP * RATE) / RATE
        sound = np.concatenate(parts).tobytes()
        # one page must fit in one database record (1 MB), so a long page gets a lower rate
        rate = 48 if now < 140 else 32
        open(f'{out}/{step["id"]}.mp3', 'wb').write(ffmpeg(
            ['-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', 'pipe:0', '-b:a', f'{rate}k', '-write_xing', '0', '-f', 'mp3', 'pipe:1'], sound))
        size = os.path.getsize(f'{out}/{step["id"]}.mp3')
        if size > 950_000:
            sys.exit(f'Page "{step["id"]}" talks for {now:.0f} seconds. Split it into two pages.')
        timing[step['id']] = {'dur': round(now, 3), 'cues': cues}
        total += now
        print(f'{step["id"]:10} {now:5.1f} s  {size // 1024} KB')
    json.dump({'voice': voice.key, 'steps': timing}, open(out + '/timing.json', 'w'))
    print(f'{lesson["id"]}: {total / 60:.1f} minutes, {made} new lines')


if __name__ == '__main__':
    main()
