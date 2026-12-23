"""Find sideways pins on public Pinterest boards and record how far to turn them.

Writes rotations.json: {"<image id>": degrees clockwise}. The iPhone widget reads it.
Each pin is judged once; delete its line to have it judged again, or edit the number by hand.
"""
import base64
import json
import os
import re
import urllib.request
from pathlib import Path

FEEDS = [f"https://in.pinterest.com/souravmallick90/{board}.rss" for board in ("portrait", "landscape")]
MODEL = "claude-haiku-5-5"
OUT = Path(__file__).with_name("rotations.json")
IMAGE = re.compile(r"https://i\.pinimg\.com/\d+x/([0-9a-f/]+/([0-9a-f]{32})\.jpg)")
# shortcut: a pin saved wide is written as 0, set it to "landscape" by hand; read its size here if the job is turned on
TURN = {"top": 0, "left": 90, "right": -90, "bottom": 0}  # upside-down art is usually on purpose
PROMPT = """This picture may have been saved sideways. Which edge of the image, as you see it, \
is the real top of the scene? Judge by the direction of faces, large figures and readable text. \
If they disagree, go with the largest ones. Figures that fall or hang are often drawn upside \
down on purpose, so trust the text over them. If unsure, answer top.
Answer with one word: top, left, right or bottom."""


def get(url, data=None, headers=None):
    request = urllib.request.Request(url, data, {"User-Agent": "Mozilla/5.0", **(headers or {})})
    with urllib.request.urlopen(request, timeout=60) as reply:
        return reply.read()


def pins(feed):
    """{image id: image address} for every pin in the feed."""
    return {m[2]: "https://i.pinimg.com/736x/" + m[1] for m in IMAGE.finditer(feed)}


def turn_for(answer):
    words = re.findall(r"\b(top|left|right|bottom)\b", answer.lower())
    return TURN[words[-1]] if words else 0


def ask_claude(image):
    body = {"model": MODEL, "max_tokens": 1024, "messages": [{"role": "user", "content": [
        {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg",
                                     "data": base64.b64encode(image).decode()}},
        {"type": "text", "text": PROMPT}]}]}
    reply = json.loads(get("https://api.anthropic.com/v1/messages", json.dumps(body).encode(), {
        "x-api-key": os.environ["ANTHROPIC_API_KEY"], "anthropic-version": "2023-06-01",
        "content-type": "application/json"}))
    return "".join(part.get("text", "") for part in reply["content"])


def main():
    done = json.loads(OUT.read_text())
    found = pins("".join(get(feed).decode() for feed in FEEDS))
    if not found:
        raise SystemExit("No pins in the feed: Pinterest may be blocking this server or the feed changed.")
    try:
        for pin, url in found.items():
            if pin not in done:
                done[pin] = turn_for(ask_claude(get(url)))
                print(pin, done[pin])
    finally:  # keep what was already paid for if a later pin fails
        OUT.write_text(json.dumps(done, indent=1) + "\n")


if __name__ == "__main__":
    main()
