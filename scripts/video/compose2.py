"""Builds the voiced walkthrough: each recorded scene cut to its voice line, captions, one audio track.

Usage: python scripts/video/compose2.py <recDir> <voiceDir> <out.mp4>
recDir holds the scenes and timing.json from record2.cjs; voiceDir holds line0.wav .. line10.wav.
"""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
REC, VOICE, OUT = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
TMP = REC / "parts2"
TMP.mkdir(exist_ok=True)
W, H = 1920, 1080
DW, DH, DX, DY = 1600, 900, 160, 24            # desktop clip on canvas
PH = 880; PW = round(375 * PH / 812); PY = 24  # phone clip on canvas
BAND = 940                                     # caption band top
CREAM, INK, MUTED = (255, 248, 238), (18, 18, 18), (91, 84, 75)
DOOR = {"s": (109, 74, 255), "c": (15, 157, 88), "b": (232, 147, 12), "k": (239, 77, 90)}
BOLD, REG = "C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/segoeui.ttf"
ENC = ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30", "-preset", "medium", "-crf", "19"]
TIMING = json.loads((REC / "timing.json").read_text())
DUR = {int(k): v for k, v in json.loads((VOICE / "durations.json").read_text()).items()}

SCRIPT = {
    0: "Hi, we are Team InnoVerse, and I'm Manas Girdhar. This is InteractUp, reimagined: our redesign for the Nexus Hackathon.",
    1: "InteractUp has great programmes, like University Immersion. But a student who loves Immersion can't join alone, and has no easy way to take it to a professor. Brands and clubs get one WhatsApp number, and no idea what to propose.",
    2: "Our idea: one community, four doors. Students, colleges, brands and clubs each walk through their own door. Here's the same programme, seen by a student, then by a college. Same facts, a different next step.",
    3: "A student opens Immersion. There's no Apply button, because colleges book it. Instead, they see exactly what their professor will receive, and copy the faculty link.",
    4: "The professor opens that link and lands straight on the College view. The estimator shows the maths: forty students for three days is ₹3,60,000. Enter ten, and it says cohorts start at twenty.",
    5: "One more click gives a one-page proposal brief with those exact numbers, ready to save as a PDF and forward to the HOD.",
    6: "The circle finder asks only what changes the answer, and explains every result. Speak with confidence, weekly, free: Certified Fluency Coaching, and here's why. Grow my career, free only: nothing qualifies, and it says so honestly, instead of showing a paid option as free.",
    7: "Save programmes to a shortlist, with no login, and send the whole list as one link. Or compare any two side by side. Where InteractUp hasn't published something, it says \"not published\".",
    8: "A brand gets a real enquiry draft: their name, a contribution like a live product brief, and the exact message before they copy it. A club chooses separately between attending an event and proposing a collaboration.",
    9: "The site speaks Hindi with one tap, has a Midnight theme, and its events calendar shows only confirmed dates, never guesses.",
    10: "Every fact has a source, the build stops if one is missing, and InteractUp's team can update programmes without touching code. Forty-four unit tests and eighty-one end-to-end tests run on phone and desktop. One community, four doors. Thank you.",
}
LABEL = {
    0: "", 1: "The problem · interactup.in today", 2: "The idea · one community, four doors",
    3: "Student's phone", 4: "Professor's phone · opens the link", 5: "Proposal brief for the HOD",
    6: "Find your circle", 7: "Shortlist and compare", 8: "Brand and club doors",
    9: "Hindi · Midnight · Events", 10: "Why it can be trusted",
}


def run(args):
    subprocess.run([FF, "-y", "-loglevel", "error", *args], check=True)


def duration(f: Path) -> float:
    out = subprocess.run([FF, "-i", str(f)], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", out).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)


WORDS = json.loads((VOICE / "words.json").read_text(encoding="utf8"))
CUTS = {c[0]: c for c in json.loads((VOICE / "cuts.json").read_text(encoding="utf8"))}
REMOVED = {"8": (143.95, 146.25)}   # a repeated phrase cut out of line 8


def spoken_words(n):
    """(time within the line's clip, word) for line n, as faster-whisper heard it."""
    _, a, b, _ = CUTS[str(n)]
    cut = REMOVED.get(str(n))
    out = []
    for w0, _, w, _ in WORDS:
        if not (a <= w0 < b) or (cut and cut[0] <= w0 < cut[1]): continue
        t = w0 - a + 0.3 - ((cut[1] - cut[0]) if cut and w0 >= cut[1] else 0)
        out.append((t, w.strip()))
    return out


def chunks(text, limit=78):
    """Caption pieces: split at sentence ends, then at commas/colons when a sentence is long."""
    out = []
    for sent in re.split(r"(?<=[.!?])\s+", text):
        if len(sent) <= limit:
            out.append(sent); continue
        cur = ""
        for part in re.split(r"(?<=[,:])\s+", sent):
            if cur and len(cur) + 1 + len(part) > limit:
                out.append(cur); cur = part
            else:
                cur = f"{cur} {part}".strip()
        if cur: out.append(cur)
    return out


def caption_pngs(n):
    """One transparent PNG per caption piece, timed by its share of the line's characters."""
    pieces = chunks(SCRIPT[n])
    total = sum(len(p) for p in pieces)
    files = []
    # Anchor each piece to the spoken words: the piece starting at a fraction f of the script's
    # characters starts when the word at the same fraction of the transcript is spoken.
    words = spoken_words(n)
    wtotal = sum(len(w) for _, w in words)
    def at(frac):
        if frac <= 0: return 0.3
        acc = 0
        for t0, w in words:
            if acc / wtotal >= frac - 1e-6: return t0
            acc += len(w)
        return words[-1][0]
    starts = []; acc = 0
    for p in pieces:
        starts.append(max(0.1, at(acc / total) - 0.15)); acc += len(p)
    starts[0] = 0.1
    bounds = starts[1:] + [DUR[n]]
    fe, fc = ImageFont.truetype(BOLD, 26), ImageFont.truetype(BOLD, 40)
    for i, p in enumerate(pieces):
        a, t = starts[i], bounds[i]
        img = Image.new("RGBA", (W, H - BAND), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        if LABEL[n]:
            lw = d.textlength(LABEL[n].upper(), font=fe)
            d.text(((W - lw) / 2, 4), LABEL[n].upper(), font=fe, fill=MUTED)
        cw = d.textlength(p, font=fc)
        d.text(((W - cw) / 2, 52), p, font=fc, fill=INK)
        f = TMP / f"cap{n}_{i}.png"; img.save(f)
        files.append((f, a, DUR[n] if i == len(pieces) - 1 else t))
    return files


def door_row(d, cx, y, size=1.0):
    w, h, gap = int(70 * size), int(100 * size), int(22 * size)
    x = cx - (4 * w + 3 * gap) / 2
    for k in "scbk":
        d.rounded_rectangle([x, y, x + w, y + h], radius=int(10 * size), fill=DOOR[k], outline=INK, width=4)
        d.ellipse([x + w - 20 * size, y + h / 2 - 5 * size, x + w - 10 * size, y + h / 2 + 5 * size], fill=INK)
        x += w + gap


def background(name, extra=None):
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    if extra: extra(d)
    p = TMP / f"bg_{name}.png"; img.save(p)
    return p


def side_text(d, lines, x, y, size=46, width=None):
    f = ImageFont.truetype(BOLD, size)
    for ln in lines:
        d.text((x, y), ln, font=f, fill=INK); y += size * 1.3


def window(name):
    """(start, length, offset-corrected source) for a recorded scene: the voice line's window."""
    src = REC / f"{name}.webm"
    tm = TIMING[name]
    off = duration(src) - tm["filmedUntil"]   # recording started a little before the script's clock
    return src, max(0.0, tm["from"] + off), tm["to"] - tm["from"]


def compose(n, bg, layers, out):
    """layers: list of (input args, filter for that input producing [vK] from [K], x, y)."""
    inputs = ["-loop", "1", "-t", f"{DUR[n]:.3f}", "-i", str(bg)]
    fc, last = [], "0"
    for k, (args, filt, x, y) in enumerate(layers, start=1):
        inputs += args
        fc.append(f"[{k}]{filt}[v{k}]")
        fc.append(f"[{last}][v{k}]overlay={x}:{y}:eof_action=repeat[o{k}]")
        last = f"o{k}"
    caps = caption_pngs(n)
    base = len(layers) + 1
    for j, (f, a, b) in enumerate(caps):
        inputs += ["-loop", "1", "-t", f"{DUR[n]:.3f}", "-i", str(f)]
        fc.append(f"[{last}][{base + j}]overlay=0:{BAND}:enable='between(t,{a:.2f},{b:.2f})'[c{j}]")
        last = f"c{j}"
    fc.append(f"[{last}]fps=30,trim=duration={DUR[n]:.3f},format=yuv420p[out]")
    run([*inputs, "-filter_complex", ";".join(fc), "-map", "[out]", *ENC, str(out)])


def clip_in(name, extra=0.0, length=None):
    src, ss, ln = window(name)
    return ["-ss", f"{ss + extra:.3f}", "-t", f"{(length or ln):.3f}", "-i", str(src)]


DESK = f"scale={DW}:{DH},setpts=PTS-STARTPTS"
PHONE = f"scale={PW}:{PH},setpts=PTS-STARTPTS"


def frame_border(d, x, y, w, h, r=22):
    d.rounded_rectangle([x - 10, y - 10, x + w + 10, y + h + 10], radius=r, fill=INK)


def desktop_scene(n, name):
    bg = background(f"{n}", lambda d: d.rounded_rectangle([DX - 6, DY - 6, DX + DW + 6, DY + DH + 6], radius=14, fill=INK))
    compose(n, bg, [(clip_in(name), DESK, DX, DY)], TMP / f"s{n}.mp4")


def phone_scene(n, name, title):
    x = (W - PW) // 2
    def deco(d):
        frame_border(d, x, PY, PW, PH)
        side_text(d, title, 110, 360)
    compose(n, background(f"{n}", deco), [(clip_in(name), PHONE, x, PY)], TMP / f"s{n}.mp4")


XL, XR = W // 2 - 330 - PW // 2, W // 2 + 330 - PW // 2


def two_phone_bg(n, left_label, right_label, placeholder):
    def deco(d):
        frame_border(d, XL, PY, PW, PH); frame_border(d, XR, PY, PW, PH)
        if placeholder:
            d.rounded_rectangle([XR, PY, XR + PW, PY + PH], radius=14, fill=(246, 241, 232))
            f = ImageFont.truetype(BOLD, 30)
            for i, ln in enumerate(["Professor's phone", "", "Waiting for", "the faculty link…"]):
                w = d.textlength(ln, font=f); d.text((XR + (PW - w) / 2, PY + PH / 2 - 80 + i * 42), ln, font=f, fill=MUTED)
        f = ImageFont.truetype(BOLD, 34)
        d.text((XL - 300, PY + PH / 2 - 40), left_label[0], font=f, fill=INK)
        d.text((XL - 300, PY + PH / 2 + 4), left_label[1], font=f, fill=DOOR["s"])
        d.text((XR + PW + 50, PY + PH / 2 - 40), right_label[0], font=f, fill=INK)
        d.text((XR + PW + 50, PY + PH / 2 + 4), right_label[1], font=f, fill=DOOR["c"])
    return background(f"{n}", deco)


def scene0():
    def deco(d):
        door_row(d, W / 2, 210, 1.3)
        for text, size, y, col in [("Team InnoVerse · Manas Girdhar", 40, 420, MUTED), ("InteractUp, reimagined", 104, 480, INK),
                                   ("One community, four doors", 48, 630, INK), ("interactup-reimagined-six.vercel.app", 34, 720, DOOR["s"]),
                                   ("InteractUp Nexus Hackathon 2026 · a concept redesign, not the official site", 26, 790, MUTED)]:
            f = ImageFont.truetype(BOLD, size); w = d.textlength(text, font=f); d.text(((W - w) / 2, y), text, font=f, fill=col)
    bg = background("0", deco)
    compose(0, bg, [], TMP / "s0.mp4")


def scene1():
    a_src, a_ss, a_len = window("01a-official-home")
    b_src, b_ss, b_len = window("01b-official-immersion")
    joined = TMP / "s1_raw.mp4"
    run(["-ss", f"{a_ss:.3f}", "-t", f"{a_len:.3f}", "-i", str(a_src), "-ss", f"{b_ss:.3f}", "-t", f"{b_len:.3f}", "-i", str(b_src),
         "-filter_complex", "[0]fps=30,setpts=PTS-STARTPTS[a];[1]fps=30,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[o]", "-map", "[o]", *ENC, str(joined)])
    bg = background("1", lambda d: d.rounded_rectangle([DX - 6, DY - 6, DX + DW + 6, DY + DH + 6], radius=14, fill=INK))
    compose(1, bg, [(["-i", str(joined)], DESK, DX, DY)], TMP / "s1.mp4")


def scene3():
    bg = two_phone_bg(3, ("Student", "opens Immersion"), ("Professor", "gets the link"), placeholder=True)
    compose(3, bg, [(clip_in("03-student"), PHONE, XL, PY)], TMP / "s3.mp4")


def scene4():
    # Left: the student's phone frozen on its last frame (the copied link). Right: the professor, live.
    src, ss, ln = window("03-student")
    still = TMP / "student_last.png"
    run(["-ss", f"{ss + ln - 0.1:.3f}", "-i", str(src), "-frames:v", "1", str(still)])
    bg = two_phone_bg(4, ("Student", "copied the link"), ("Professor", "opens it"), placeholder=False)
    compose(4, bg, [(["-loop", "1", "-t", f"{DUR[4]:.3f}", "-i", str(still)], PHONE, XL, PY), (clip_in("04-professor"), PHONE, XR, PY)], TMP / "s4.mp4")


scene0(); print("0")
scene1(); print("1")
desktop_scene(2, "02-home"); print("2")
scene3(); print("3")
scene4(); print("4")
desktop_scene(5, "05-brief"); print("5")
phone_scene(6, "06-finder", ["Find", "your circle"]); print("6")
desktop_scene(7, "07-shortlist"); print("7")
phone_scene(8, "08-brand-club", ["Brand drafts", "an enquiry.", "", "Club picks", "Attend or", "Propose."]); print("8")
desktop_scene(9, "09-hindi-dark"); print("9")
desktop_scene(10, "10-trust"); print("10")

# Join the video parts, then the voice lines, and put them together.
(TMP / "list.txt").write_text("".join(f"file '{(TMP / f's{n}.mp4').as_posix()}'\n" for n in range(11)))
video = TMP / "video.mp4"
run(["-f", "concat", "-safe", "0", "-i", str(TMP / "list.txt"), "-c", "copy", str(video)])
# Each part is a whole number of frames, so trim every voice line (it ends in 0.3 s of silence)
# to its part's exact length; otherwise the voice drifts ahead of the picture scene by scene.
for n in range(11):
    run(["-i", str(VOICE / f"line{n}.wav"), "-af", f"apad,atrim=0:{duration(TMP / f's{n}.mp4'):.3f}", str(TMP / f"a{n}.wav")])
(TMP / "alist.txt").write_text("".join(f"file '{(TMP / f'a{n}.wav').as_posix()}'\n" for n in range(11)))
voice = TMP / "voice.wav"
run(["-f", "concat", "-safe", "0", "-i", str(TMP / "alist.txt"), "-c", "copy", str(voice)])
run(["-i", str(video), "-i", str(voice), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
     "-movflags", "+faststart", "-shortest", str(OUT)])
t = 0.0
for n in range(11):
    print(f"{n:>2}  {t:6.1f} – {t + DUR[n]:6.1f}  {LABEL[n] or 'Title'}"); t += DUR[n]
print(f"video {duration(video):.2f}s · voice {duration(voice):.2f}s -> {OUT}")
