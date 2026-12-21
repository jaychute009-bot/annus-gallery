"""Build media.json: the list of photos and videos the gallery shows.

Runs on GitHub every time files are added, so nobody has to edit a list by hand.
Each item is dated by the commit that last added or changed it (its upload time).
"""
import json
import os
import re
import subprocess
from urllib.parse import quote

MEDIA_DIR = "media"
PHOTO_TYPES = {"jpg", "jpeg", "png", "gif", "webp", "avif"}
VIDEO_TYPES = {"mp4", "webm", "mov", "m4v"}


def readable(name):
    """A file name with broken characters must not stop the whole site updating."""
    return os.fsencode(name).decode("utf-8", "replace")


def nice_name(name):
    """'beach-day_2024.jpg' -> 'Beach day 2024'."""
    stem = os.path.splitext(readable(name))[0]
    stem = re.sub(r"[\s_\-]+", " ", stem).strip()
    return stem[:1].upper() + stem[1:] if stem else "Untitled"


def upload_time(path):
    """Time of the last commit touching this file; falls back to the file's own time."""
    try:
        out = subprocess.run(
            ["git", "log", "-1", "--format=%ct", "--", path],
            capture_output=True, text=True, check=True,
        ).stdout.strip()
        if out:
            return int(out)
    except (OSError, subprocess.CalledProcessError, ValueError):
        pass
    return int(os.path.getmtime(path))


def main():
    items, albums = [], set()
    for root, dirs, files in os.walk(MEDIA_DIR):
        dirs[:] = [d for d in dirs if not d.startswith(".")]  # skip hidden folders
        for name in files:
            if name.startswith("."):
                continue
            ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
            if ext in PHOTO_TYPES:
                kind = "photo"
            elif ext in VIDEO_TYPES:
                kind = "video"
            else:
                continue
            path = os.path.join(root, name)
            rel = os.path.relpath(path, MEDIA_DIR).replace(os.sep, "/")
            folder = os.path.dirname(rel)
            album = nice_name(os.path.basename(folder)) if folder else ""
            if album:
                albums.add(album)
            items.append({
                "src": MEDIA_DIR + "/" + quote(os.fsencode(rel), safe="/"),
                "type": kind,
                "title": nice_name(name),
                "album": album,
                "time": upload_time(path),
            })

    items.sort(key=lambda i: (-i["time"], i["src"]))
    data = {"items": items, "albums": sorted(albums, key=str.lower)}
    with open("media.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"media.json: {len(items)} items, {len(albums)} albums")


if __name__ == "__main__":
    main()
