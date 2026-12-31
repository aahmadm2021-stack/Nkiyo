#!/usr/bin/env python3
"""يبني خريطة تنقّل تقريبية: معرّف العنصر → الشاشة الهدف.

الكود مموّه ويستخدم ViewBinding، فاستخراج `new Intent(...)` غير ممكن (0 نتيجة).
لذلك نستخدم تطابق الرموز بين معرّف العنصر وأسماء الشاشات، مع خريطة يدوية
للتدفقات الأساسية المعروفة من التحليل.

    python3 tools/nav_graph.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LAYOUTS = ROOT / "app" / "data" / "layouts"
SCREENS = ROOT / "app" / "data" / "screens.json"
OUT = ROOT / "app" / "data" / "nav.json"

PREFIX = re.compile(r"^(iv|tv|btn|ll|rl|fl|img|ic|layout|view|rl_|cl)_")
STOP = {"of", "the", "a", "an", "my", "on", "in", "to", "for", "and", "or", "is", "no",
        "id", "item", "content", "container", "root", "view", "layout", "btn", "img", "icon"}

# تدفقات أساسية مؤكدة من التحليل (activity_*/fragment_*) — تتقدّم على التخمين
CURATED = {
    "activity_main_splash": "activity_login_main",
    "activity_login_main": "activity_main",
    "activity_main": "fragment_home_live_pager",
    "fragment_home_live_pager": "fragment_audio_room_detail",
    "fragment_audio_room_detail": "activity_room_setting",
    "fragment_me_main": "activity_settings",
    "activity_settings": "activity_message_setting",
    "fragment_find_infomation": "activity_rank_contribute_list",
    "fragment_nim_recent_contacts": "fragment_private_chat",
    "activity_wallet_halfscreen": "activity_bill",
    "activity_room": "fragment_audio_room_detail",
    "activity_room_setting": "activity_room_settings_by_audience",
}


def tokens(s: str) -> set[str]:
    s = PREFIX.sub("", s.lower())
    return {t for t in re.split(r"[_\W]+", s) if len(t) > 2 and t not in STOP}


def collect_ids(node, acc: set[str]) -> None:
    if isinstance(node, dict):
        i = node.get("id")
        if isinstance(i, str) and i:
            acc.add(i)
        for v in node.values():
            collect_ids(v, acc)
    elif isinstance(node, list):
        for v in node:
            collect_ids(v, acc)


def main() -> None:
    screens = json.loads(SCREENS.read_text(encoding="utf-8"))["screens"]
    names = [s["layout"] for s in screens]
    index = {n: tokens(n) for n in names}

    graph: dict[str, dict] = {}
    for name in names:
        p = LAYOUTS / f"{name}.json"
        if not p.exists():
            continue
        ids: set[str] = set()
        collect_ids(json.loads(p.read_text(encoding="utf-8")), ids)
        targets: dict[str, str] = {}
        for i in ids:
            t = tokens(i)
            if not t:
                continue
            best, score = None, 0.0
            for cand, ct in index.items():
                if cand == name or not ct:
                    continue
                s = len(t & ct) / len(t | ct)
                if s > score:
                    best, score = cand, s
            if best and score >= 0.34:
                targets[i] = best
        graph[name] = {"ids": sorted(ids), "targets": targets,
                       "curated": CURATED.get(name)}

    OUT.write_text(json.dumps(graph, ensure_ascii=False), encoding="utf-8")
    edges = sum(len(v["targets"]) for v in graph.values())
    print(f"شاشات: {len(graph)} | روابط مُستنتجة: {edges} | شاشات بلا روابط: "
          f"{sum(1 for v in graph.values() if not v['targets'])}")


if __name__ == "__main__":
    main()
