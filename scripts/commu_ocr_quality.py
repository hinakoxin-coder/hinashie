"""Conservative screen OCR admission and name matching (no text generation)."""
import unicodedata
import re

def label_norm(value):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", value or ""))

# Confusable glyphs observed in two preprocessing passes. Never use these
# alone: an independent exact dictionary name must also be present.
CONFUSABLE = {"プロデューサ-": "プロデューサー", "手毯": "手毬", "憐羽": "燐羽"}

def rejected_candidate(candidate):
    # The primary OCR saw no dialogue; a disagreeing secondary engine alone
    # is insufficient evidence. Keep the interval for source re-extraction.
    return (not candidate.get("lineOptions") and "blank" in (candidate.get("flags") or [])
            and candidate.get("secondaryOcr", {}).get("agrees") is False)

def resolve_speaker(candidate, people):
    known = set(people)
    original = candidate.get("speakerId")
    if rejected_candidate(candidate):
        return None
    if original in known and "check_label" not in (candidate.get("flags") or []):
        return original
    aliases = {}
    if isinstance(people, dict):
        for key, person in people.items():
            for label in [person.get("name"), *person.get("aliases", [])]:
                if label:
                    aliases[label_norm(label)] = key
    opts = [(label_norm(o.get("text")), o.get("confidence", 0))
            for o in candidate.get("nameOptions", [])]
    # Require two agreeing OCR passes, exact name in one and no contradictory
    # alternative. Preserve ambiguous names rather than infer from dialogue.
    for name, confidence in opts:
        who = aliases.get(name)
        if not who or confidence < .90:
            continue
        if any(other == name and score >= .85 or CONFUSABLE.get(other) == name and score >= .65
               for other, score in opts if (other, score) != (name, confidence)):
            if all(not other or CONFUSABLE.get(other, other) == name for other, _ in opts):
                return who
        # Two identical options can also have identical confidence values.
        if sum(other == name and score >= .85 for other, score in opts) >= 2 and all(not other or other == name for other, _ in opts):
            return who
    # For a known candidate, two close glyph variants may be corrected
    # without inventing a speaker. Keep the original OCR review flag.
    if original in known and len(opts) >= 2:
        for name, score in opts:
            if aliases.get(name) == original and score >= .60 and all(
                    CONFUSABLE.get(other, other) == name and conf >= .60 for other, conf in opts):
                return original
    return None
