"""Synthesizes the soundtrack of the promotional videos: python3 store/video/music.py (needs ffmpeg).

120 BPM, so one beat is 0.5 s. The cuts and clicks of video.html fall on the same beats.
"""
import array
import math
import os
import random
import subprocess
import tempfile
import wave

RATE = 44100
DURATION = 20
BEAT = 0.5
STEP = BEAT / 4
SIZE = DURATION * RATE
DROP, END_CARD, LAST_HIT = 4, 16, 18

random.seed(7)
left, right = [0.0] * SIZE, [0.0] * SIZE
send = [0.0] * SIZE  # reverb input
ducked_left, ducked_right = [0.0] * SIZE, [0.0] * SIZE  # pumped by the kick


def hertz(note):
    return 440 * 2 ** ((note - 69) / 12)


def lowpass(samples, cutoff):
    """Two-pole resonant low-pass filter. `cutoff` maps a time in seconds to a frequency."""
    low = band = 0.0
    output = []
    for i, sample in enumerate(samples):
        f = 2 * math.sin(math.pi * min(cutoff(i / RATE), 7000) / RATE)
        low += f * band
        band += f * (sample - low - 0.7 * band)
        output.append(low)
    return output


def highpass(samples, amount):
    previous = result = 0.0
    output = []
    for sample in samples:
        result = amount * (result + sample - previous)
        previous = sample
        output.append(result)
    return output


def shape(seconds, function):
    return [function(i / RATE) for i in range(int(seconds * RATE))]


def noise(seconds):
    return [random.uniform(-1, 1) for _ in range(int(seconds * RATE))]


def envelope(samples, decay, attack=0.002):
    return [s * min(1, i / RATE / attack) * math.exp(-i / RATE * decay) for i, s in enumerate(samples)]


def saw(frequency, seconds, detune=0.0):
    step = frequency * 2 ** (detune / 1200) / RATE
    return [2 * ((i * step + detune * 0.013) % 1) - 1 for i in range(int(seconds * RATE))]


def add(samples, start, volume, pan=0.0, reverb=0.0, ducked=False):
    offset = int(start * RATE)
    a, b = (ducked_left, ducked_right) if ducked else (left, right)
    gain_left, gain_right = volume * (1 - pan), volume * (1 + pan)
    for i in range(min(len(samples), SIZE - offset)):
        a[offset + i] += samples[i] * gain_left
        b[offset + i] += samples[i] * gain_right
        send[offset + i] += samples[i] * volume * reverb


KICK = shape(0.38, lambda t: math.sin(2 * math.pi * (48 * t + 3.6 * (1 - math.exp(-t * 38)))) * math.exp(-t * 8.5) * min(1, (0.38 - t) * 40))
IMPACT = shape(1.1, lambda t: math.sin(2 * math.pi * (36 * t + 5 * (1 - math.exp(-t * 18)))) * math.exp(-t * 4.2))
CRASH = envelope(highpass(noise(1.4), 0.75), 3.2)
CLAP = [a + b for a, b in zip(envelope(lowpass(highpass(noise(0.25), 0.8), lambda t: 3800), 20),
                              shape(0.25, lambda t: 0))]
for delay in (0.011, 0.022):
    for i, sample in enumerate(envelope(lowpass(highpass(noise(0.2), 0.8), lambda t: 3800), 24)):
        if i + int(delay * RATE) < len(CLAP):
            CLAP[i + int(delay * RATE)] += sample * 0.8
HAT = [s * 1.7 for s in envelope(highpass(noise(0.06), 0.45), 75)]
OPEN_HAT = [s * 1.7 for s in envelope(highpass(noise(0.22), 0.45), 17)]
CLICK = envelope(shape(0.05, lambda t: math.sin(2 * math.pi * 1900 * t) + 0.6 * math.sin(2 * math.pi * 3100 * t)), 130, 0.0005)
KEY = envelope(lowpass(highpass(noise(0.03), 0.6), lambda t: 5000), 160, 0.0005)


def whoosh(seconds):
    raw = noise(seconds)
    swept = lowpass(raw, lambda t: 300 + 5200 * math.sin(math.pi * t / seconds) ** 2)
    return [s * math.sin(math.pi * i / len(swept)) ** 2 for i, s in enumerate(swept)]


def bass(note):
    raw = [x + y for x, y in zip(saw(hertz(note), 0.2), saw(hertz(note), 0.2, 9))]
    body = lowpass(raw, lambda t: 140 + 1500 * math.exp(-t * 22))
    sub = shape(0.2, lambda t: math.sin(2 * math.pi * hertz(note) * t))
    return [(x * 0.5 + y * 0.7) * min(1, i / 90) * min(1, (len(body) - i) / 900) for i, (x, y) in enumerate(zip(body, sub))]


def stab(notes, seconds=0.32, decay=11.0, brightness=3600):
    count = int(seconds * RATE)
    raw = [0.0] * count
    for note in notes:
        for detune in (-11, 0, 11):
            for i, sample in enumerate(saw(hertz(note), seconds, detune)):
                if i < count:
                    raw[i] += sample / len(notes) / 2
    filtered = lowpass(raw, lambda t: 350 + brightness * math.exp(-t * decay))
    return [s * min(1, i / 60) * min(1, (count - i) / 1200) for i, s in enumerate(filtered)]


# One entry per bar: bass root and minor-key chord.
BARS = {2: (33, (57, 60, 64, 67)), 3: (33, (57, 60, 64, 67)), 4: (29, (57, 60, 64, 65)), 5: (31, (55, 59, 62, 69)),
        6: (33, (57, 60, 64, 67)), 7: (29, (57, 60, 64, 65)), 8: (31, (55, 59, 62, 69))}
BASS_STEPS = [(2, 0), (3, 0), (6, 0), (7, 12), (10, 0), (11, 0), (14, 12), (15, 7)]
STAB_STEPS = [0, 3, 6, 11, 14]


def arrange():
    # Intro: tense pulse, then a riser and a short silence before the drop.
    for i in range(16):
        add(HAT, i * STEP, 0.16 if i % 2 else 0.26, 0.2)
    pulse = bass(33)
    for i in range(0, 30, 2):
        add(pulse, i * STEP, 0.34)
    for time in (0, 1.5):
        add(IMPACT, time, 0.6, reverb=0.2)
    for time, volume in ((2, 0.75), (2.5, 0.6), (3, 0.7), (3.5, 0.85)):
        add(IMPACT, time, volume, reverb=0.15)
        add(stab((45, 46, 57), 0.3, 9, 2600), time, 0.5, reverb=0.4)
    riser = lowpass(noise(1.75), lambda t: 300 + 5500 * (t / 1.75) ** 2)
    add([s * (i / len(riser)) ** 2 for i, s in enumerate(riser)], 2, 0.42)
    for i in range(6):
        add(CLAP, 3 + i * STEP, 0.12 + i * 0.05)

    # Groove.
    for beat in range(int(DROP / BEAT), int(LAST_HIT / BEAT)):
        time = beat * BEAT
        add(KICK, time, 0.95)
        add(OPEN_HAT, time + BEAT / 2, 0.2 if time >= 8 else 0.13, -0.25)
        if beat % 2:
            add(CLAP, time, 0.5, reverb=0.25)
    for step in range(int(DROP / STEP), int(LAST_HIT / STEP)):
        add(HAT, step * STEP, (0.17, 0.07, 0.12, 0.09)[step % 4], 0.3)
    for bar, (root, chord) in BARS.items():
        notes = {offset: bass(root + offset) for offset in (0, 7, 12)}
        for step, offset in BASS_STEPS:
            add(notes[offset], bar * 2 + step * STEP, 0.62, ducked=True)
        hit = stab(chord, brightness=2000 if bar < 4 else 4200)
        for step in STAB_STEPS:
            time = bar * 2 + step * STEP
            add(hit, time, 0.34 if bar < 4 else 0.42, reverb=0.35, ducked=True)
            add(hit, time + 3 * STEP, 0.12, 0.7 if step % 2 else -0.7, ducked=True)
    for time in (DROP, 8, 12, END_CARD, LAST_HIT):
        add(CRASH, time, 0.3, reverb=0.3)
        add(IMPACT, time, 0.55)
    add(stab((45, 57, 60, 64, 71), 2, 1.6, 3000), LAST_HIT, 0.75, reverb=0.6)
    add(KICK, LAST_HIT, 0.95)

    # Sound effects.
    for time in (1, 7, 9, 9.5, 11.5):
        add(CLICK, time, 0.5)
    for time in (1.0, 4.9, 5.85, 6.7, 8.4, 9.75, 11.45, 15.85):
        add(whoosh(0.4), time, 0.5, reverb=0.2)
    for start, end in ((5.3, 5.75), (6.05, 6.6), (10.95, 11.35)):
        for i in range(int((end - start) / 0.055)):
            add(KEY, start + i * 0.055, 0.4, 0.2 if i % 2 else -0.2)
    for i, note in enumerate((76, 81, 88)):
        add(envelope(shape(0.4, lambda t: math.sin(2 * math.pi * hertz(note) * t)), 11), 10 + i * 0.06, 0.2, reverb=0.5)


def master():
    for i in range(SIZE):
        time = i / RATE
        duck = 1 - 0.75 * math.exp(-(time % BEAT) * 9) if DROP <= time < LAST_HIT else 1
        left[i] += ducked_left[i] * duck
        right[i] += ducked_right[i] * duck
    for index, (output, delays) in enumerate(((left, (1557, 1977, 2389)), (right, (1617, 2053, 2467)))):
        for delay in delays:
            line = [0.0] * delay
            damped = 0.0
            for i in range(SIZE):
                echo = line[i % delay]
                damped += 0.45 * (echo - damped)
                line[i % delay] = send[i] + damped * 0.8
                output[i] += echo * 0.16
    data = array.array("h")
    for i in range(SIZE):
        time = i / RATE
        fade = min(1, (DURATION - time) / 1.5) ** 1.5
        if time < DROP:  # a breath just before the drop
            fade *= min(1, max(0, (DROP - 0.17 - time) / 0.05))
        for channel in (left, right):
            data.append(int(math.tanh(channel[i] * 1.15) * 21500 * fade))
    return data


def main():
    arrange()
    data = master()
    output = os.path.join(os.path.dirname(os.path.abspath(__file__)), "music.m4a")
    with tempfile.TemporaryDirectory() as folder:
        source = os.path.join(folder, "music.wav")
        with wave.open(source, "wb") as file:
            file.setnchannels(2)
            file.setsampwidth(2)
            file.setframerate(RATE)
            file.writeframes(data.tobytes())
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", source, "-ar", "48000",
                        "-c:a", "aac", "-b:a", "192k", output], check=True)
    print(output)


main()
