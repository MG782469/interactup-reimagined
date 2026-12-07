"""Joins the recorded scenes into one 1920x1080 MP4 with a scene timeline.

Usage: python scripts/video/compose.py <clipsDir> <out.mp4>
Phone scenes sit on a cream background with a caption; the two-phone scene shows
the student's phone (left) and the professor's phone (right) side by side.
"""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
TMP = SRC / "parts"
TMP.mkdir(exist_ok=True)
W, H, PH = 1920, 1080, 970          # canvas, phone height on canvas
PW = round(375 * PH / 812)          # phone width on canvas
CREAM, INK = (255, 248, 238), (18, 18, 18)
FONT = "C:/Windows/Fonts/segoeuib.ttf"


def run(args):
    subprocess.run([FF, "-y", "-loglevel", "error", *args], check=True)


def duration(f: Path) -> float:
    out = subprocess.run([FF, "-i", str(f)], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", out).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)


def background(name, captions):
    """captions: list of (text, centre_x)."""
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FONT, 38)
    for text, cx in captions:
        w = d.textlength(text, font=f)
        d.text((cx - w / 2, 22), text, font=f, fill=INK)
    p = TMP / f"{name}.png"
    img.save(p)
    return p


ENC = ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30", "-preset", "medium", "-crf", "20"]

desktop = lambda clip, out: run(["-i", str(clip), "-vf", f"scale={W}:{H},fps=30", *ENC, str(out)])


def phone(clip, out, caption):
    bg = background(out.stem, [(caption, W / 2)])
    run(["-loop", "1", "-i", str(bg), "-i", str(clip), "-filter_complex",
         f"[1]scale={PW}:{PH}[p];[0][p]overlay=(W-w)/2:90:shortest=1,fps=30", *ENC, str(out)])


def two_phones(student, professor, out):
    ds = duration(student)
    bg = background(out.stem, [("Student's phone", W / 2 - 330), ("Professor's phone (opens the link)", W / 2 + 330)])
    x1, x2 = W // 2 - 330 - PW // 2, W // 2 + 330 - PW // 2
    run(["-loop", "1", "-i", str(bg), "-i", str(student), "-i", str(professor), "-filter_complex",
         f"[1]scale={PW}:{PH},tpad=stop_mode=clone:stop_duration=60[s];"
         f"[2]scale={PW}:{PH},tpad=start_mode=clone:start_duration={ds:.2f}[p];"
         f"[0][s]overlay={x1}:90[a];[a][p]overlay={x2}:90:shortest=1,fps=30", *ENC, str(out)])


parts = [
    # The official site shows a loading screen first; keep only the last 14 s of that scene.
    ("01-official", lambda o: run(["-sseof", "-14", "-i", str(SRC / "01-official.webm"), "-vf", f"scale={W}:{H},fps=30", *ENC, str(o)])),
    ("02-home", lambda o: desktop(SRC / "02-home.webm", o)),
    ("03-two-phones", lambda o: two_phones(SRC / "03a-student.webm", SRC / "03b-professor.webm", o)),
    ("04-finder", lambda o: phone(SRC / "04-finder.webm", o, "Find your circle")),
    ("05-brand-club", lambda o: phone(SRC / "05-brand-club.webm", o, "Brand drafts an enquiry · Club picks Attend or Propose")),
    ("06-close", lambda o: desktop(SRC / "06-close.webm", o)),
]

timeline, t = [], 0.0
for name, make in parts:
    out = TMP / f"{name}.mp4"
    make(out)
    d = duration(out)
    timeline.append({"scene": name, "start": round(t, 1), "end": round(t + d, 1)})
    t += d
(TMP / "list.txt").write_text("".join(f"file '{(TMP / (n + '.mp4')).as_posix()}'\n" for n, _ in parts))
run(["-f", "concat", "-safe", "0", "-i", str(TMP / "list.txt"), "-c", "copy", str(OUT)])
print(json.dumps(timeline, indent=1))
print(f"total {t:.1f} s -> {OUT}")
