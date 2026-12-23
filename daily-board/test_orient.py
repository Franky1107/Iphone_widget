import json

import pytest

import orient

A, B = "a" * 32, "b" * 32
FEED = "".join(f'<item><img src="https://i.pinimg.com/236x/aa/bb/cc/{p}.jpg"></item>' for p in (A, B)) + '<img src="">'


def test_answers():
    assert [orient.turn_for(a) for a in ("Right", "left.", "top", "bottom", "no idea")] == [-90, 90, 0, 0, 0]


def run(monkeypatch, tmp_path, ask, feed=FEED):
    out = tmp_path / "rotations.json"
    out.write_text(json.dumps({A: 0}))
    monkeypatch.setattr(orient, "OUT", out)
    monkeypatch.setattr(orient, "get", lambda url: feed.encode())
    monkeypatch.setattr(orient, "ask_claude", ask)
    try:
        orient.main()
    finally:
        run.saved = json.loads(out.read_text())


def test_only_new_pins_are_asked(monkeypatch, tmp_path):
    asked = []
    run(monkeypatch, tmp_path, lambda image: asked.append(1) or "right")
    assert run.saved == {A: 0, B: -90} and len(asked) == 1


def test_failures_keep_the_file(monkeypatch, tmp_path):
    def broken(image):
        raise OSError("API down")
    with pytest.raises(OSError):
        run(monkeypatch, tmp_path, broken)
    assert run.saved == {A: 0}
    with pytest.raises(SystemExit):
        run(monkeypatch, tmp_path, broken, feed="<html>login</html>")
    assert run.saved == {A: 0}
