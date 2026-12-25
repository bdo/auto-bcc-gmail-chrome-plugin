"""Synthesizes the background music of the promotional videos: python3 store/video/music.py (needs ffmpeg)."""
import array
import math
import os
import subprocess
import tempfile
import wave

RATE = 44100
DURATION = 27.5
STEP = DURATION / 64  # 8 chords of 8 notes
CHORDS = [(48, 64, 67, 72), (43, 62, 67, 71), (45, 60, 64, 69), (41, 60, 65, 69),
          (48, 64, 67, 72), (43, 62, 67, 71), (41, 60, 65, 69), (48, 64, 67, 72)]
PATTERN = [1, 2, 3, 2, 1, 2, 3, 2]


def tone(note, seconds, attack, decay, harmonics):
    pitch = 2 * math.pi * 440 * 2 ** ((note - 69) / 12) / RATE
    count = int(seconds * RATE)
    release = int(0.08 * RATE)
    return [sum(level * math.sin(pitch * (h + 1) * i) for h, level in enumerate(harmonics))
            * min(1, i / (attack * RATE)) * math.exp(-i / (decay * RATE)) * min(1, (count - i) / release)
            for i in range(count)]


def main():
    size = int(DURATION * RATE)
    left, right = [0.0] * size, [0.0] * size

    def mix(samples, start, volume, pan):
        offset = int(start * RATE)
        gain_left, gain_right = volume * (1 - pan), volume * (1 + pan)
        for i in range(min(len(samples), size - offset)):
            left[offset + i] += samples[i] * gain_left
            right[offset + i] += samples[i] * gain_right

    plucks, pads = {}, {}
    for c, chord in enumerate(CHORDS):
        start = c * 8 * STEP
        for n, note in enumerate(chord):
            if note not in pads:
                pads[note] = tone(note, 8 * STEP, 0.6, 6, [1, 0.25])
            mix(pads[note], start, 0.13 if n == 0 else 0.05, 0)
        for s, n in enumerate(PATTERN):
            note = chord[n] + 12
            if note not in plucks:
                plucks[note] = tone(note, 1.6, 0.006, 0.38, [1, 0.35, 0.12])
            mix(plucks[note], start + s * STEP, 0.12, -0.3 if s % 2 else 0.3)

    peak = max(max(map(abs, left)), max(map(abs, right)))
    data = array.array("h")
    for l, r in zip(left, right):
        data.extend((int(l / peak * 26000), int(r / peak * 26000)))
    output = os.path.join(os.path.dirname(os.path.abspath(__file__)), "music.m4a")
    with tempfile.TemporaryDirectory() as folder:
        source = os.path.join(folder, "music.wav")
        with wave.open(source, "wb") as file:
            file.setnchannels(2)
            file.setsampwidth(2)
            file.setframerate(RATE)
            file.writeframes(data.tobytes())
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", source, "-af",
                        f"loudnorm=I=-18:TP=-2,afade=t=in:d=0.4,afade=t=out:st={DURATION - 2.2}:d=2.2",
                        "-ar", "48000", "-c:a", "aac", "-b:a", "160k", output], check=True)
    print(output)


main()
