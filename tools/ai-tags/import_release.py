from pathlib import Path
import hashlib
import json

ROOT = Path(__file__).resolve().parents[2]
TAG_DIR = ROOT / "catalog/ai-tags"

def chinese(value):
    return value.get('zh', []) if isinstance(value, dict) else value or []


def project(row):
    return {
        'id': row['id'],
        'name': {'zh': row['nameZh'], 'en': row['nameEn']},
        'purpose': {'zh': row.get('purpose'), 'en': row.get('purposeEn')},
        'cues': {'zh': chinese(row.get('cues')), 'en': row.get('cuesEn', [])},
        'commonErrors': row.get('commonErrors', []),
        'cautions': {'zh': chinese(row.get('cautions')), 'en': row.get('cautionsEn', [])},
        'alternative': row.get('alternative'),
        'tags': {'category': row.get('category'), 'activeMuscles': row.get('activeMuscles'),
                 'synergistMuscles': row.get('synergistMuscles'), 'equipment': row.get('equipment'),
                 'position': row.get('position'), 'difficulty': row.get('level'), 'scenes': row.get('scenes')},
        'unilateral': row.get('unilateral'),
        'startingSide': row.get('startingSide'),
        'defaultDose': row.get('defaultDose'),
        'training': row.get('training'),
        'reviewStatus': row['reviewStatus'],
        'trainingDefinitionComplete': row['trainingDefinitionComplete'],
        'releaseSource': {key: value for key, value in (row.get('source') or {}).items()
                          if key in ('commit', 'spec', 'track', 'recipe', 'renderCommit')},
    }

def main():
    import argparse
    parser = argparse.ArgumentParser(description="Reproduce the r2-v40 published action text snapshot.")
    parser.add_argument("catalog", type=Path, help="path to the r2-v40 public catalog downloaded separately")
    parser.add_argument("--check", action="store_true", help="compare output with the checked-in snapshot")
    args = parser.parse_args()
    raw = args.catalog.read_bytes()
    expected = "46f43086451154ce860825a399d2be8aa4f9c90582098de97f1e1f1a7ff85172"
    if len(raw) != 6331805 or hashlib.sha256(raw).hexdigest() != expected:
        parser.error("catalog does not match the published r2-v40 byte count and SHA-256")
    pack = json.loads(raw)
    rows = {row['id']: row for row in pack['actions']}
    if len(rows) != 300 or len(rows) != len(pack['actions']):
        parser.error("r2-v40 must contain 300 unique IDs")
    local = {p.stem for p in (ROOT / "catalog/production/v3-text").glob("*.json")}
    supplemental = sorted(rows.keys() - local)
    manifest = {
        "format": "pose-hub-published-tag-coverage@1",
        "pack": "r2-v40",
        "catalogUrl": "https://media.uuugk.win/pack/r2-v40/catalog.json",
        "catalogSha256": expected,
        "catalogBytes": len(raw),
        "semanticCatalog": pack['semanticCatalog'],
        "actionIds": sorted(rows),
        "supplementalTextIds": supplemental,
        "showcaseOnlyIds": sorted(i for i, row in rows.items() if not row['trainingDefinitionComplete']),
    }

    def emit(path, data):
        content = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
        if args.check:
            if path.read_text(encoding="utf-8") != content:
                parser.error(f"snapshot needs regeneration: {path.relative_to(ROOT)}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8", newline="\n")

    emit(TAG_DIR / "published-r2-v40.json", manifest)
    for action_id in supplemental:
        emit(TAG_DIR / "release-text" / (action_id + ".json"), project(rows[action_id]))
    print(f"{len(rows)} published actions · {len(supplemental)} supplemental definitions")

if __name__ == "__main__":
    main()
