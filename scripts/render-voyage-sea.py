"""Render the original intro sea bed. Build-time authoring only; needs NumPy and ffmpeg.

No speech or sourced recordings. Deterministic layered drone, colored-noise surf,
and one distant struck bell, with a baked narration duck and a long final wave.
"""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import wave

import numpy as np

RATE = 44100
DURATION = 25.0


def smooth(value):
    value = np.clip(value, 0, 1)
    return value * value * (3 - 2 * value)


def render():
    t = np.arange(round(RATE * DURATION), dtype=np.float64) / RATE
    rng = np.random.default_rng(87241)

    def noise(low, high, power):
        frequencies = np.fft.rfftfreq(len(t), 1 / RATE)
        spectrum = np.fft.rfft(rng.normal(size=len(t)))
        curve = (np.maximum(frequencies, 1) ** -power)
        curve *= smooth((frequencies - low * .5) / low)
        curve *= np.exp(-((frequencies / high) ** 3))
        colored = np.fft.irfft(spectrum * curve, n=len(t))
        return colored / max(np.sqrt(np.mean(colored ** 2)), 1e-8)

    # A breathing low register with overtone texture and soft moving air.
    swell = smooth(t / 1.8) * (1 - smooth((t - 19.3) / 3.0))
    drift = .025 * np.sin(t * .37)
    drone = (.33 * np.sin(2 * np.pi * 55 * t + drift)
             + .24 * np.sin(2 * np.pi * 73.416 * t - drift)
             + .10 * np.sin(2 * np.pi * 110.08 * t)
             + .065 * np.sin(2 * np.pi * 146.83 * t)
             + noise(34, 620, .9) * .15)
    drone *= swell * (.89 + .11 * np.sin(t * .65)) * .17

    # Surf arrives with the first visible horizon. A distinct last wave rises
    # after the question and carries the longer abyss descent and game reveal.
    arrival = smooth((t - 1.1) / 1.5)
    waves = .40 + .60 * (.5 + .5 * np.sin(t * .95 - 1.4)) ** 2
    last_wave = np.exp(-((t - 20.0) / 2.1) ** 2) * .75
    # Roughly 2 dB less noise; the drone and far bell retain their character.
    surf_envelope = arrival * (waves * .036 + last_wave * .0576)
    surf_envelope *= 1 - smooth((t - 22.6) / 2.1)
    common = noise(90, 3700, .45)
    left = drone + (common * .84 + noise(150, 3200, .55) * .3) * surf_envelope
    right = drone + (common * .84 + noise(150, 3200, .55) * .3) * surf_envelope

    # One far, warm bell, with inharmonic partials and two faint room reflections.
    bell = np.zeros_like(t)
    for delay, level in [(0, 1), (.31, .17), (.69, .08)]:
        age = np.maximum(0, t - 2.9 - delay)
        attack = smooth(age / .035) * (t >= 2.9 + delay)
        for ratio, weight, decay in [(1, 1, 2.3), (2.756, .35, 1.6), (5.404, .13, .9)]:
            bell += np.sin(2 * np.pi * 392 * ratio * age) * np.exp(-age / decay) * attack * weight * level * .041
    left += bell * .82
    right += bell

    # -4.5 dB under speech, with a gentle return after the last word at 17.2 s.
    duck = 1 - smooth((t - 5.02) / .38) * (1 - 10 ** (-4.5 / 20))
    duck += smooth((t - 17.2) / 1.15) * (1 - 10 ** (-4.5 / 20))
    end = 1 - smooth((t - 23.4) / 1.3)
    audio = np.stack([left, right], axis=1) * duck[:, None] * end[:, None]
    # Fixed mastering gain keeps the surf distant and the voice in front.
    audio *= 1.35
    return t, np.clip(audio, -.85, .85)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--ffmpeg', required=True)
    options = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    work = root / '.qa'
    work.mkdir(exist_ok=True)
    t, audio = render()
    wav = work / 'voyage-sea-bed.wav'
    with wave.open(str(wav), 'wb') as output:
        output.setnchannels(2)
        output.setsampwidth(2)
        output.setframerate(RATE)
        output.writeframes((audio * 32767).astype('<i2').tobytes())
    mp3 = work / 'voyage-sea-bed.mp3'
    subprocess.run([options.ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', '-i', str(wav),
                    '-codec:a', 'libmp3lame', '-b:a', '160k', str(mp3)], check=True)
    digest = hashlib.sha256(mp3.read_bytes()).hexdigest()
    destination = root / 'public' / 'audio' / f'voyage-sea-bed-{digest[:12]}.mp3'
    destination.write_bytes(mp3.read_bytes())
    rms = {}
    for label, start, end in [('swell', .2, 1.8), ('horizon', 1.8, 2.8), ('voice_bed', 7, 12), ('closing_wave', 19.2, 21.2), ('tail', 22.7, 24.0)]:
        values = audio[(t >= start) & (t < end)]
        rms[label] = round(float(20 * np.log10(np.sqrt(np.mean(values ** 2)) + 1e-10)), 2)
    report = {'file': str(destination.relative_to(root)).replace('\\', '/'), 'sha256': digest,
              'durationSeconds': DURATION, 'bytes': destination.stat().st_size,
              'peakDbfs': round(float(20 * np.log10(np.max(np.abs(audio)))), 2), 'windowRmsDbfs': rms}
    (work / 'voyage-sea-report.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
