#!/usr/bin/env python3
"""Static quality checks for the site (no dependencies).

Errors (fail the build):
  - page without <html lang>, <title>, meta description or canonical
  - JSON-LD block that does not parse
  - internal link, script, stylesheet or image that points to a missing file
  - hreflang alternate that points to a missing page, or is not reciprocal
  - sitemap URL with no matching file
Warnings (reported only):
  - indexable page missing from sitemap.xml
  - duplicate <title> across pages

Usage: python .github/scripts/check_site.py [site_root]
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

SITE = "https://bahabaniyounes.github.io"
SKIP_PAGES = {"googled63516992f9dbd16.html"}          # search-console verification file
NOINDEX_OK = {"404.html"}
# Anchors that page scripts create at run time (tool cards, research tabs).
DYNAMIC_ANCHORS = ("tool-", "learn")


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.title = ""
        self._in_title = False
        self.desc = None
        self.canonical = None
        self.robots = ""
        self.alternates = {}
        self.refs = []          # (attr, value)
        self.ids = set()
        self.ld = []
        self._in_ld = False
        self._ld_buf = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "html":
            self.lang = a.get("lang")
        elif tag == "title":
            self._in_title = True
        elif tag == "meta":
            name = (a.get("name") or "").lower()
            if name == "description":
                self.desc = a.get("content", "")
            elif name == "robots":
                self.robots = (a.get("content") or "").lower()
        elif tag == "link":
            rel = (a.get("rel") or "").lower()
            if rel == "canonical":
                self.canonical = a.get("href")
            elif rel == "alternate" and a.get("hreflang"):
                self.alternates[a["hreflang"]] = a.get("href")
            elif a.get("href") and rel in ("stylesheet", "preload", "icon", "manifest"):
                self.refs.append(("href", a["href"]))
        elif tag == "script":
            if a.get("type") == "application/ld+json":
                self._in_ld = True
                self._ld_buf = []
            elif a.get("src"):
                self.refs.append(("src", a["src"]))
        elif tag in ("a", "area") and a.get("href"):
            self.refs.append(("href", a["href"]))
        elif tag in ("img", "source", "iframe", "video", "audio") :
            if a.get("src"):
                self.refs.append(("src", a["src"]))
            for part in (a.get("srcset") or "").split(","):
                part = part.strip().split(" ")[0]
                if part:
                    self.refs.append(("srcset", part))

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        elif tag == "script" and self._in_ld:
            self._in_ld = False
            self.ld.append("".join(self._ld_buf))

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        if self._in_ld:
            self._ld_buf.append(data)


def url_to_path(root: Path, url: str):
    """Map a site URL to a local file, or None if it is not on this site."""
    if not url.startswith(SITE):
        return None
    path = unquote(urlsplit(url).path) or "/"
    target = root / path.lstrip("/")
    if path.endswith("/"):
        target = target / "index.html"
    return target


def resolve(root: Path, page: Path, ref: str):
    """Return the local file an internal reference points to, or None for external refs."""
    if re.match(r"^(https?:|mailto:|tel:|data:|javascript:|#|//)", ref) or not ref.strip():
        return None
    parts = urlsplit(ref)
    path = unquote(parts.path)
    if not path:
        return None
    base = root if path.startswith("/") else page.parent
    target = (base / path.lstrip("/")).resolve()
    if path.endswith("/") or target.is_dir():
        target = target / "index.html"
    return target


def main():
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    errors, warnings = [], []
    pages = {}
    for f in sorted(root.rglob("*.html")):
        rel = f.relative_to(root).as_posix()
        if rel.startswith((".git/", "node_modules/", ".github/")) or f.name in SKIP_PAGES:
            continue
        p = Page()
        p.feed(f.read_text(encoding="utf-8"))
        pages[rel] = (f, p)

    titles = {}
    for rel, (f, p) in pages.items():
        noindex = "noindex" in p.robots
        if not p.lang:
            errors.append(f"{rel}: missing <html lang>")
        if not p.title.strip():
            errors.append(f"{rel}: missing <title>")
        if not noindex and rel not in NOINDEX_OK:
            if not p.desc:
                errors.append(f"{rel}: missing meta description")
            if not p.canonical:
                errors.append(f"{rel}: missing canonical link")
            elif url_to_path(root, p.canonical) and not url_to_path(root, p.canonical).exists():
                errors.append(f"{rel}: canonical points to missing page {p.canonical}")
            titles.setdefault(p.title.strip(), []).append(rel)
        for i, block in enumerate(p.ld, 1):
            try:
                json.loads(block)
            except json.JSONDecodeError as e:
                errors.append(f"{rel}: JSON-LD block {i} does not parse ({e.msg} at line {e.lineno})")
        for attr, ref in p.refs:
            target = resolve(root, f, ref)
            if target is not None and not target.exists():
                errors.append(f"{rel}: broken {attr} -> {ref}")
            elif target is not None and "#" in ref and target.suffix == ".html":
                frag = urlsplit(ref).fragment
                tp = pages.get(target.relative_to(root).as_posix())
                if frag and tp and frag not in tp[1].ids and not frag.startswith(("toggle-", ":~:") + DYNAMIC_ANCHORS):
                    warnings.append(f"{rel}: anchor #{frag} not found in {target.relative_to(root).as_posix()}")
        # hreflang: targets exist and point back
        for lang, href in p.alternates.items():
            tpath = url_to_path(root, href or "")
            if tpath is None:
                errors.append(f"{rel}: hreflang={lang} is not a site URL: {href}")
                continue
            if not tpath.exists():
                errors.append(f"{rel}: hreflang={lang} points to missing page {href}")
                continue
            if lang == "x-default":
                continue
            other = pages.get(tpath.relative_to(root).as_posix())
            if other and p.canonical and p.canonical not in other[1].alternates.values():
                errors.append(f"{rel}: hreflang={lang} -> {href} does not link back")

    for t, rels in titles.items():
        if len(rels) > 1:
            warnings.append(f"duplicate <title> '{t[:60]}' on: {', '.join(rels)}")

    sm = root / "sitemap.xml"
    if sm.exists():
        locs = re.findall(r"<loc>\s*([^<]+?)\s*</loc>", sm.read_text(encoding="utf-8"))
        listed = set()
        for loc in locs:
            path = url_to_path(root, loc)
            if path is None or not path.exists():
                errors.append(f"sitemap.xml: {loc} has no matching file")
            else:
                listed.add(path.resolve())
        for rel, (f, p) in pages.items():
            if "noindex" in p.robots or rel in NOINDEX_OK:
                continue
            canon = url_to_path(root, p.canonical or "")
            if canon is not None and canon.resolve() != f.resolve():
                continue      # page canonicalises elsewhere
            if f.resolve() not in listed:
                warnings.append(f"sitemap.xml: {rel} is not listed")

    print(f"Checked {len(pages)} pages.")
    for w in warnings:
        print(f"::warning::{w}")
    for e in errors:
        print(f"::error::{e}")
    print(f"{len(errors)} error(s), {len(warnings)} warning(s).")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
