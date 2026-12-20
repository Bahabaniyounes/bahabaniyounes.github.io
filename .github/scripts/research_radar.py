#!/usr/bin/env python3
"""Weekly research radar for assets/js/research-data.js.

1. Asks OpenAlex for recent peer-reviewed articles on the site's GeoAI topics.
2. Drops anything already in the database (DOI, URL or title match).
3. If ANTHROPIC_API_KEY is set, Claude writes an Arabic summary, picks the
   topic, tags and study type, and rejects off-topic papers; the accepted
   papers are added to the top of BB_PAPERS.
4. Always writes a Markdown digest (for the pull request or issue body).

Outputs for GitHub Actions (in $GITHUB_OUTPUT): changed=true|false, count=N.
Usage: python .github/scripts/research_radar.py [site_root] [digest_path]
"""
import datetime as dt
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

DATA = "assets/js/research-data.js"
MAX_NEW = int(os.environ.get("RADAR_MAX_NEW", "6"))
LOOKBACK_DAYS = int(os.environ.get("RADAR_LOOKBACK_DAYS", "45"))
MODEL = "claude-opus-5-5"

# OpenAlex search phrases -> topic hint for the summariser.
QUERIES = [
    ("landslide susceptibility machine learning", "hazard"),
    ("flood mapping Sentinel-1 deep learning", "hazard"),
    ("land use land cover change deep learning satellite", "rs"),
    ("GeoAI foundation model remote sensing", "ai"),
    ("LiDAR point cloud deep learning", "rs"),
    ("urban heat island remote sensing", "urban"),
    ("site suitability GIS multi-criteria AHP", "gis"),
    ("groundwater potential mapping GIS remote sensing", "water"),
    ("crop yield prediction satellite machine learning", "agri"),
    ("Saudi Arabia remote sensing", "env"),
    ("Jordan GIS remote sensing", "env"),
]


def http_json(url, data=None, headers=None, timeout=60):
    req = urllib.request.Request(url, data=data, headers=headers or {})
    req.add_header("User-Agent", "research-radar (GitHub Actions)")
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.load(r)
        except Exception:
            if attempt == 2:
                raise
            time.sleep(3 * (attempt + 1))


def norm_title(t):
    return re.sub(r"[^a-z0-9]+", "", (t or "").lower())


def abstract(inv):
    if not inv:
        return ""
    pos = {}
    for word, idxs in inv.items():
        for i in idxs:
            pos[i] = word
    return " ".join(pos[i] for i in sorted(pos))


def existing_keys(js):
    urls = set(re.findall(r"url:'([^']+)'", js)) | set(re.findall(r'url:"([^"]+)"', js))
    dois = {u.lower().split("doi.org/")[-1] for u in urls if "doi.org/" in u}
    titles = {norm_title(t) for t in re.findall(r"\bt:'((?:[^'\\]|\\.)*)'", js)}
    titles |= {norm_title(t) for t in re.findall(r'\bt:"((?:[^"\\]|\\.)*)"', js)}
    ids = set(re.findall(r"\bid:'([^']+)'", js)) | set(re.findall(r'\bid:"([^"]+)"', js))
    return urls, dois, titles, ids


def js_keys(js, name):
    m = re.search(r"window\." + name + r"=\{(.*?)\};", js, re.S)
    return re.findall(r"(\w+)\s*:", m.group(1)) if m else []


def fetch_candidates(dois, titles):
    since = (dt.date.today() - dt.timedelta(days=LOOKBACK_DAYS)).isoformat()
    seen, out = set(), []
    for q, topic in QUERIES:
        params = {
            "search": q,
            "filter": f"from_publication_date:{since},type:article,has_doi:true,has_abstract:true,language:en",
            "sort": "relevance_score:desc",
            "per-page": "8",
        }
        url = "https://api.openalex.org/works?" + urllib.parse.urlencode(params)
        try:
            res = http_json(url).get("results", [])
        except Exception as e:
            print(f"OpenAlex query failed ({q}): {e}", file=sys.stderr)
            continue
        for w in res:
            doi = (w.get("doi") or "").lower().replace("https://doi.org/", "")
            title = w.get("title") or ""
            src = ((w.get("primary_location") or {}).get("source") or {})
            if not doi or doi in seen or doi in dois or norm_title(title) in titles:
                continue
            if not src.get("display_name") or src.get("type") not in ("journal", None):
                continue
            seen.add(doi)
            authors = [a["author"]["display_name"] for a in w.get("authorships", []) if a.get("author")]
            out.append({
                "doi": doi,
                "title": title.strip(),
                "authors": (authors[0] + " et al.") if len(authors) > 1 else (authors[0] if authors else ""),
                "year": w.get("publication_year"),
                "journal": src.get("display_name"),
                "cited": w.get("cited_by_count", 0),
                "abstract": abstract(w.get("abstract_inverted_index"))[:3000],
                "hint": topic,
                "score": w.get("relevance_score") or 0,
            })
        time.sleep(0.3)
    out.sort(key=lambda c: c["score"], reverse=True)
    return out[: MAX_NEW * 3]


def summarise(cands, topics, techs):
    """Ask Claude for Arabic summaries + classification. Returns {doi: record}."""
    import anthropic

    schema = {
        "type": "object",
        "properties": {
            "papers": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "doi": {"type": "string"},
                        "relevant": {"type": "boolean"},
                        "topic": {"type": "string", "enum": topics},
                        "tags": {"type": "array", "items": {"type": "string", "enum": techs}},
                        "type": {"type": "string", "enum": ["s", "r", "f"]},
                        "summary_ar": {"type": "string"},
                        "key_result": {"type": "string"},
                    },
                    "required": ["doi", "relevant", "topic", "tags", "type", "summary_ar", "key_result"],
                    "additionalProperties": False,
                },
            }
        },
        "required": ["papers"],
        "additionalProperties": False,
    }
    system = (
        "You curate a bilingual research database for a GIS, remote sensing and GeoAI consultant "
        "who works in Saudi Arabia and Jordan. For each paper you receive, decide whether it is a "
        "genuine GIS / remote sensing / GeoAI study worth listing (relevant=false for off-topic, "
        "purely medical, or very low-substance work). For relevant papers write summary_ar: one or two "
        "sentences in clear Modern Standard Arabic (at most 60 words) saying what the study did, where, "
        "with which data and method, and what it found; keep technical terms such as CNN, LSTM, "
        "Sentinel-2 or LiDAR in Latin script. key_result: the headline metric exactly as reported in "
        "the abstract (for example 'AUC = 0.94 · OA = 91%'), or an empty string if the abstract gives "
        "none; never invent numbers. type: s = applied study, r = review or survey, f = foundational "
        "reference. tags: one to three technique tags that the abstract supports. Use the topic hint "
        "only as a hint. Return one entry per input paper, keyed by its doi."
    )
    payload = [{k: c[k] for k in ("doi", "title", "journal", "year", "abstract", "hint")} for c in cands]
    client = anthropic.Anthropic()
    resp = client.beta.messages.create(
        model=MODEL,
        max_tokens=16000,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        output_config={"effort": "medium", "format": {"type": "json_schema", "schema": schema}},
        system=system,
        messages=[{"role": "user", "content": json.dumps(payload, ensure_ascii=False)}],
    )
    if resp.stop_reason == "refusal":
        print("Claude declined the request; no papers added.", file=sys.stderr)
        return {}
    if resp.stop_reason == "max_tokens":
        print("Response hit max_tokens; no papers added.", file=sys.stderr)
        return {}
    text = next(b.text for b in resp.content if b.type == "text")
    return {p["doi"].lower(): p for p in json.loads(text)["papers"]}


def js_str(s):
    return json.dumps(s, ensure_ascii=False)


def make_id(c, ids):
    first = re.sub(r"[^a-z]", "", (c["authors"].split(" et al.")[0].split()[-1:] or ["paper"])[0].lower()) or "paper"
    if first == "paper":
        first = "doi" + re.sub(r"[^a-z0-9]", "", c["doi"].split("/")[-1].lower())[-6:]
    base = f"{first}{c['year']}"
    i, pid = 1, base
    while pid in ids:
        i += 1
        pid = f"{base}{chr(96 + i)}"
    ids.add(pid)
    return pid


def record(c, s, pid):
    return (
        "{id:" + js_str(pid) + ",tg:" + json.dumps(s["tags"]) + ",t:" + js_str(c["title"])
        + ",a:" + js_str(c["authors"]) + f",y:{int(c['year'])},j:" + js_str(c["journal"])
        + f",c:{int(c['cited'] or 0)},topic:" + js_str(s["topic"]) + ",type:" + js_str(s["type"]) + ",\n"
        + " url:" + js_str("https://doi.org/" + c["doi"]) + ",\n"
        + " sum:" + js_str(s["summary_ar"].strip()) + ",\n"
        + " kr:" + js_str(s["key_result"].strip()) + "},\n"
    )


def main():
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
    digest_path = Path(sys.argv[2] if len(sys.argv) > 2 else "radar-digest.md")
    path = root / DATA
    js = path.read_text(encoding="utf-8")
    urls, dois, titles, ids = existing_keys(js)
    topics, techs = js_keys(js, "BB_TOPICS"), js_keys(js, "BB_TECH")
    cands = fetch_candidates(dois, titles)
    print(f"{len(cands)} new candidate paper(s) from OpenAlex.")

    added, rejected = [], []
    if cands and os.environ.get("ANTHROPIC_API_KEY"):
        summaries = summarise(cands, topics, techs)
        recs = []
        for c in cands:
            s = summaries.get(c["doi"])
            if not s or not s["relevant"] or not s["summary_ar"].strip():
                rejected.append(c)
                continue
            if len(added) >= MAX_NEW:
                break
            recs.append(record(c, s, make_id(c, ids)))
            added.append((c, s))
        if recs:
            marker = "window.BB_PAPERS=[\n"
            if marker not in js:
                raise SystemExit("BB_PAPERS marker not found in research-data.js")
            js = js.replace(marker, marker + "".join(recs), 1)
            js = re.sub(r"window\.BB_UPDATED='[^']*'", f"window.BB_UPDATED='{dt.date.today().isoformat()}'", js, 1)
            path.write_text(js, encoding="utf-8", newline="\n")

    today = dt.date.today().isoformat()
    lines = [f"## Research radar — {today}", ""]
    if added:
        lines += [f"Added **{len(added)}** paper(s) to `{DATA}`. Review the Arabic summaries, then merge to publish.", ""]
        for c, s in added:
            lines += [f"- **{c['title']}** — {c['authors']}, *{c['journal']}* ({c['year']}) · `{s['topic']}` · [DOI](https://doi.org/{c['doi']})",
                      f"  - {s['summary_ar']}" + (f" — {s['key_result']}" if s["key_result"] else "")]
        if rejected:
            lines += ["", f"<details><summary>{len(rejected)} candidate(s) judged off-topic</summary>", ""]
            lines += [f"- {c['title']} ([DOI](https://doi.org/{c['doi']}))" for c in rejected]
            lines += ["", "</details>"]
    elif cands and not os.environ.get("ANTHROPIC_API_KEY"):
        lines += ["No `ANTHROPIC_API_KEY` secret is set, so nothing was added automatically. New candidates:", ""]
        for c in cands[:MAX_NEW * 2]:
            lines += [f"- **{c['title']}** — {c['authors']}, *{c['journal']}* ({c['year']}) · [DOI](https://doi.org/{c['doi']})"]
    else:
        lines += ["No new relevant papers this week."]
    digest_path.write_text("\n".join(lines) + "\n", encoding="utf-8")

    out = os.environ.get("GITHUB_OUTPUT")
    if out:
        with open(out, "a", encoding="utf-8") as f:
            needs_issue = bool(cands) and not os.environ.get("ANTHROPIC_API_KEY")
            f.write(f"changed={'true' if added else 'false'}\ncount={len(added)}\n"
                    f"candidates={len(cands)}\nissue={'true' if needs_issue else 'false'}\n")
    print(f"Added {len(added)}, rejected {len(rejected)}.")


if __name__ == "__main__":
    main()
