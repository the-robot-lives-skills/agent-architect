#!/usr/bin/env python3
"""check-npl-ids.py — validate NPLLoad/NPLSpec expressions against the live id registry.

Usage: check-npl-ids.py FILE... [--conventions DIR] [--glyphs] [--json]
Env NPL_CONVENTIONS_DIR supplies --conventions when the flag is absent.
Checks:
  · load/spec grammar + component ids (aliases on wave-1 servers = WARNING,
    instructional ids = INFO, unknown/dead = ERROR)
  · filename tokens (`pumps.yaml`, `directives.md`) are NOT dot grammar
  · --glyphs: directive/prefix glyph forms + emitted tags validated against
    the conventions `syntax:` corpus (invented glyph = ERROR, unknown
    <npl-*> tag = WARNING)
Ignore markers: a line containing `npl-lint:ignore`, or any line between
`<!-- npl-lint:ignore-start -->` and `<!-- npl-lint:ignore-end -->`, is skipped.
Exit: 0 clean (warnings/info allowed) · 1 errors found · 2 usage error.
"""
import json
import os
import re
import sys

# LIVE ID REGISTRY (NPLLoad error-trick probe, 2026-11-11; notes/00-loader-mechanics.md)
BAKED_REGISTRY = {
    "syntax": ["qualifier", "size-indicator", "highlight", "attention", "placeholder",
               "in-fill", "infer", "literal-string", "omission", "conditional-logic",
               "prompt-section"],
    "declarations": ["npl-declaration", "framework-extension", "agent-extension",
                     "agent-declaration", "persona-agent-declaration",
                     "tool-agent-declaration", "service-agent-declaration"],
    "directives": ["table-formatting", "diagram-visualization", "temporal-control",
                   "template-integration", "interactive-element", "identifier-management",
                   "explanatory-note", "section-reference", "explicit-instruction",
                   "todo-task"],
    "prefixes": ["question-answering", "translation", "classification",
                 "entity-recognition", "sentiment-analysis", "conversation",
                 "summarization", "topic-modeling", "text-to-speech",
                 "speech-recognition", "text-generation", "code-generation",
                 "image-captioning", "word-riddle", "feature-extraction"],
    "prompt-sections": ["example-prompt-section", "note-prompt-section",
                        "diagram-prompt-section", "syntax-prompt-section",
                        "format-prompt-section", "template-prompt-section",
                        "alg-prompt-section", "alg-pseudo-prompt-section",
                        "artifact-prompt-section", "handlebars-instructions",
                        "algorithm-specification", "iterative-annotation",
                        "formal-proof", "symbolic-logic", "higher-order-logic",
                        "symbolic-latex"],
    "special-sections": ["npl-extension", "agent-declaration", "runtime-flags",
                         "secure-prompt", "named-template"],
    "pumps": ["intent-declaration", "plan-of-action", "chain-of-thought",
              "mode-of-thought", "reflection", "critical-analysis",
              "evaluation-framework", "thought-bubble", "mood", "vector-of-self",
              "mind-reader", "synthetic-hormones", "runtime-flags"],
}
# Wave-1 component aliases (spec: NPL conventions aliases; resolve on servers >= wave 1)
BAKED_ALIASES = {
    "pumps": {
        "intent": "intent-declaration", "npl-intent": "intent-declaration",
        "poa": "plan-of-action", "cot": "chain-of-thought", "mode": "mode-of-thought",
        "ref": "reflection", "critique": "critical-analysis",
        "rubric": "evaluation-framework", "thought": "thought-bubble",
        "vos": "vector-of-self", "mindread": "mind-reader",
        "hormones": "synthetic-hormones", "flags": "runtime-flags",
    },
}
BAKED_SECTION_ALIASES = {"fences": "prompt-sections"}
# Instructional entries — loadable ONLY when named explicitly (pumps#pump-ordering);
# whole-section loads exclude them. Slugs per conventions `instructional:` lists.
BAKED_INSTRUCTIONAL = {
    "pumps": ["reflection-emojis", "thought-bubble-types", "mode-registry",
              "hormone-reference", "threshold-reference",
              "agent-integration-patterns", "pump-ordering",
              "conditional-pump-application", "complex-reasoning-lifecycle",
              "planning-implementation"],
    "declarations": ["version-control-rules", "framework-scope-inheritance",
                     "implementation-guidelines", "agent-lifecycle-overview",
                     "best-practices-declaration-prompts"],
}
# No equivalent on any server — still errors everywhere.
DEAD_IDS = {"tangent": None, "panel": None}
WHOLE_SECTION_WARN = {"pumps", "prompt-sections", "prefixes"}

# Glyph/tag corpora (from conventions `syntax:` lines; fallback baked).
BAKED_DIRECTIVE_GLYPHS = {"▦", "📊", "⏳", "⇆", "🚀", "🆔", "📖", "📂", "➤", "⬜"}
BAKED_PREFIX_GLYPHS = {"❓", "🌐", "🏷", "👁", "💡", "💬", "📄", "📊", "🔊",
                       "🗣", "🖋", "🖥", "🖼", "🗣❓", "🧪"}
BAKED_TAGS = {"npl-intent", "npl-poa", "npl-cot", "npl-mode", "npl-ref",
              "npl-critique", "npl-rubric", "npl-thought", "npl-vos",
              "npl-mindread", "npl-hormones", "npl-mood", "npl-flags",
              "npl-flag", "npl-prompt-section", "npl-declaration"}

# module-level active data (main()/tests assign; scan_* reads)
registry = {k: list(v) for k, v in BAKED_REGISTRY.items()}
aliases = {s: dict(a) for s, a in BAKED_ALIASES.items()}
section_aliases = dict(BAKED_SECTION_ALIASES)
instructional = {s: list(v) for s, v in BAKED_INSTRUCTIONAL.items()}
directive_glyphs = set(BAKED_DIRECTIVE_GLYPHS)
prefix_glyphs = set(BAKED_PREFIX_GLYPHS)
canonical_tags = set(BAKED_TAGS)
check_glyphs = False

CAP_RE = re.compile(r":[+]\d+$")
NPLLOAD_RE = re.compile(r"NPLLoad\s*\(\s*(?:expression\s*=\s*)?([\"'])(.+?)\1", re.S)
NPLSPEC_RE = re.compile(r"[\{\s,]?spec\s*[:=]\s*([\"'])([^\"'\n]+)\1")
NPLLOAD_CLI_RE = re.compile(r"(?<![\w-])npl-load\b")
DOT_RE = re.compile(r"(?<![@\w./-])(" + "|".join(
    sorted(list(BAKED_REGISTRY) + ["fences"], key=len, reverse=True)) +
    r")\.([a-z][a-z0-9_-]*)")
FILE_EXT_TOKENS = {"md", "yaml", "yml", "html", "py", "sh"}  # `pumps.yaml` is a file, not a load term
TAG_RE = re.compile(r"</?(npl-[a-z][a-z0-9-]*)")
DIRECTIVE_SCAN_RE = re.compile(r"⟪\s*([^⟪⟫:\s*_=~][^⟪⟫:*_=~]{0,11}?)\s*:")
PREFIX_SCAN_RE = re.compile(r"([^\s⟪⟫`\"'<>|()\[\]{}*_=~/-]{1,12})➤")
ELLIPSIS_RE = re.compile(r"^[.…⋯·]+$")  # `…`, `...` placeholders, never glyphs
SYNTAX_KEY_RE = re.compile(r"^\s*(?:-\s+)?syntax:\s*(.*)$")
IGNORE_LINE_RE = re.compile(r"npl-lint:ignore")


def _norm_glyph(tok):
    """Compare emoji clusters without variation selectors/ZWJ noise."""
    return tok.replace("️", "").replace("‍", "").strip()


def _is_ascii_form(tok):
    if ELLIPSIS_RE.match(tok):
        return True  # `…`/`...` placeholders are not glyph claims
    return all(ord(c) < 0x2000 for c in tok)  # `{glyph}`, `EMOJI` placeholders are fine


def build_registry_from_conventions(dirpath):
    """Line-based extractor (no PyYAML): top-level `components:` list entries'
    `slug:` (fallback `name:`) at two-space indent. Returns {section: [ids]}."""
    reg = {}
    for fname in sorted(os.listdir(dirpath)):
        if not fname.endswith(".yaml") or fname == "npl.yaml":
            continue
        section = fname[:-5]
        ids = _extract_component_ids(os.path.join(dirpath, fname))
        if ids is not None:
            reg[section] = ids
    return reg


def _extract_component_ids(path):
    lines = _read_lines(path)
    if "components:" not in lines:
        return None
    ids, name, slug, in_items = [], None, None, False

    def flush():
        if in_items:
            ids.append(slug or name)

    for ln in lines[lines.index("components:") + 1:]:
        m = re.match(r"^  (slug|name):\s*(\S.*?)\s*$", ln)
        if ln.startswith("- "):
            flush()
            in_items = True
            item = re.match(r"- (name):\s*(\S.*)", ln)
            name = item.group(2) if item else None
            slug = None
        elif m and in_items:
            v = m.group(2).strip("\"' ")
            if m.group(1) == "slug":
                slug = v
            elif name is None:
                name = v
        elif re.match(r"^\S", ln):
            flush()
            in_items = False
            if not ln.startswith("components:"):
                break
    flush()
    return ids


def _read_lines(path):
    with open(path, encoding="utf-8", errors="replace") as fh:
        return fh.read().splitlines()


def _extract_aliases(path):
    """Component-level `aliases:` (inline `[a, b]` or block list at the same
    indent) → {alias: canonical-id-of-owning-component}."""
    lines = _read_lines(path)
    if "components:" not in lines:
        return {}
    out = {}
    name = slug = None
    in_items = in_aliases = False
    for ln in lines[lines.index("components:") + 1:]:
        if re.match(r"^(?!- )\S", ln) and not ln.startswith("components:"):
            break
        if ln.startswith("- "):
            in_items = True
            item = re.match(r"- (?:name|slug):\s*(\S.*)", ln)
            name = item.group(1).strip("\"' ") if item else None
            slug = None
            in_aliases = False
        elif in_items:
            m = re.match(r"^  (slug|name):\s*(\S.*?)\s*$", ln)
            if m:
                v = m.group(2).strip("\"' ")
                if m.group(1) == "slug":
                    slug = v
                elif name is None:
                    name = v
                in_aliases = False
            elif re.match(r"^  aliases:\s*(.*)$", ln):
                in_aliases = True
                flow = re.match(r"^  aliases:\s*\[([^]]*)\]", ln)
                if flow:
                    canonical = slug or name
                    for a in flow.group(1).split(","):
                        a = a.strip().strip("\"' ")
                        if a and canonical:
                            out[a] = canonical
            elif in_aliases and re.match(r"^  - \S", ln):
                canonical = slug or name
                a = ln[4:].strip().strip("\"' ")
                if a and canonical:
                    out[a] = canonical
            elif re.match(r"^  \w", ln):
                in_aliases = False
    return out


def _extract_instructional(path):
    """Top-level `instructional:` list entries' slugs."""
    lines = _read_lines(path)
    if "instructional:" not in lines:
        return []
    out = []
    for ln in lines[lines.index("instructional:") + 1:]:
        if re.match(r"^[a-z_][\w-]*:", ln):  # next top-level key ends the list
            break
        m = re.match(r"^  slug:\s*(\S.*?)\s*$", ln)
        if m:
            out.append(m.group(1).strip("\"' "))
    return out


def _extract_section_aliases(path):
    """`section_aliases:` in the manifest — inline flow map or nested key map."""
    out = {}
    try:
        lines = _read_lines(path)
    except OSError:
        return out
    for i, ln in enumerate(lines):
        m = re.match(r"^\s*section_aliases:\s*(.*)$", ln)
        if not m:
            continue
        flow = re.match(r"\{\s*(.*?)\s*\}", m.group(1))
        if flow:
            for pair in flow.group(1).split(","):
                if ":" in pair:
                    k, v = pair.split(":", 1)
                    out[k.strip().strip("\"' ")] = v.strip().strip("\"' ")
        else:
            base = len(ln) - len(ln.lstrip())
            for nl in lines[i + 1:]:
                km = re.match(r"^\s{,%d}(\w[\w-]*):\s*(\S.*?)\s*$" % (base + 1,), nl)
                if re.match(r"^\s*\w", nl) and (len(nl) - len(nl.lstrip())) <= base:
                    break
                if km:
                    out[km.group(1)] = km.group(2).strip("\"' ")
    return out


def _extract_syntax_glyphs_tags(path):
    """Glyph tokens + `<npl-*>` tags from any `syntax:` line/block-scalar body."""
    lines = _read_lines(path)
    glyphs, tags = set(), set()
    in_block, base = False, 0

    def consume(s):
        for g in DIRECTIVE_SCAN_RE.findall(s):
            glyphs.add(_norm_glyph(g))
        for g in PREFIX_SCAN_RE.findall(s):
            glyphs.add(_norm_glyph(g))
        tags.update(re.findall(r"<(npl-[a-z][a-z0-9-]*)", s))

    for ln in lines:
        m = SYNTAX_KEY_RE.match(ln)
        if m:
            val = m.group(1)
            if val.strip() in ("|", ">", "|-", ">-", ""):
                in_block, base = True, len(ln) - len(ln.lstrip())
            else:
                in_block = False
                consume(val)
            continue
        if in_block:
            if ln.strip() and (len(ln) - len(ln.lstrip())) <= base:
                in_block = False
            else:
                consume(ln)
    return glyphs, tags


def load_conventions(dirpath):
    """Full convention-derived data set: registry, aliases, section_aliases,
    instructional ids, glyph/tag corpora."""
    reg = build_registry_from_conventions(dirpath)
    al, inst = {}, {}
    dg, pg, tags = set(BAKED_DIRECTIVE_GLYPHS), set(), set(BAKED_TAGS)
    sa = dict(BAKED_SECTION_ALIASES)
    npl_path = os.path.join(dirpath, "npl.yaml")
    if os.path.isfile(npl_path):
        found = _extract_section_aliases(npl_path)
        if found:
            sa = found
    for fname in sorted(os.listdir(dirpath)):
        if not fname.endswith(".yaml") or fname == "npl.yaml":
            continue
        section = fname[:-5]
        path = os.path.join(dirpath, fname)
        a = _extract_aliases(path)
        if a:
            al.setdefault(section, {}).update(a)
        i = _extract_instructional(path)
        if i:
            inst[section] = i
        glyphs, t = _extract_syntax_glyphs_tags(path)
        tags |= t
        if section == "directives" and glyphs:
            dg = glyphs
        elif section == "prefixes" and glyphs:
            pg = glyphs
    return {"registry": reg, "aliases": al, "section_aliases": sa,
            "instructional": inst, "directive_glyphs": dg,
            "prefix_glyphs": pg, "tags": tags}


def _dead_msg(id_):
    return "dead id `%s` — no equivalent in the live registry (errors on every server)" % id_


def _alias_msg(section, id_):
    return "`%s#%s` is an alias of `%s` — prefer canonical id (loads on servers ≥ wave 1; errors on older)" % (section, id_, aliases.get(section, {}).get(id_))


def _id_note(id_):
    if id_ in DEAD_IDS:
        return " — " + _dead_msg(id_)
    for sec, amap in aliases.items():
        if id_ in amap:
            return " — alias of `%s`; prefer canonical id" % amap[id_]
    return ""


def _check_term(term, grammar, add, line):
    """grammar: 'load' (#) or 'spec' (:)."""
    subtract = term.startswith("-")
    core = term[1:] if subtract else term
    core = CAP_RE.sub("", core)  # NPLLoad example cap `:+N`
    if not core or core in ("*",) or ELLIPSIS_RE.match(core):
        return
    if grammar == "load":
        if ":" in core:
            add("error", line, "NPLLoad uses `#` grammar, not `:` — `%s` is NPLSpec form" % term)
            return
        section, _, rest = core.partition("#")
        ids = rest.split(",") if rest else []
    else:
        if "#" in core:
            add("error", line, "NPLSpec uses `:` grammar, not `#` — `%s` is NPLLoad form" % term)
            return
        section, _, rest = core.partition(":")
        ids = rest.split(",") if rest else []
    if not section:
        return
    if section in section_aliases:
        target = section_aliases[section]
        add("warning", line, "`%s` is a legacy alias of `%s` (loads all 16) — name components instead" % (section, target))
        section = target
        aliased = True
    else:
        aliased = False
    if section not in registry:
        add("error", line, "unknown section `%s` — not served" % section)
        return
    if not ids:
        if not aliased and section in WHOLE_SECTION_WARN:
            add("warning", line, "whole-section load `%s` — load components, not the section" % core)
        return
    for id_ in ids:
        if not id_ or id_ == "*":
            continue
        if id_ in DEAD_IDS:
            add("error", line, _dead_msg(id_))
        elif id_ in aliases.get(section, {}):
            add("warning", line, _alias_msg(section, id_))
        elif id_ in registry[section]:
            pass
        elif id_ in instructional.get(section, []):
            add("info", line, "instructional id `%s#%s` — loads only when named explicitly (whole-section loads exclude it)" % (section, id_))
        else:
            add("error", line, "unknown component id `%s` in section `%s`" % (id_, section))


def _check_glyphs_line(line, add, lineno):
    for m in DIRECTIVE_SCAN_RE.finditer(line):
        tok = m.group(1)
        if _is_ascii_form(tok):
            continue
        if _norm_glyph(tok) not in directive_glyphs:
            add("error", lineno, "invented directive glyph `⟪%s:` — no such `syntax:` form in the conventions" % tok)
    for m in PREFIX_SCAN_RE.finditer(line):
        tok = m.group(1)
        if _is_ascii_form(tok):
            continue
        if _norm_glyph(tok) not in prefix_glyphs:
            add("error", lineno, "invented prefix glyph `%s➤` — no such `syntax:` form in the conventions" % tok)
    for m in TAG_RE.finditer(line):
        tag = m.group(1)
        if tag == "npl-reflection":
            add("warning", lineno, "`<npl-reflection>` tag is stale — emit `<npl-ref>`")
        elif check_glyphs and tag not in canonical_tags:
            add("warning", lineno, "`<%s>` is not a canonical emitted tag" % tag)


def scan_text(text, add):
    in_ignore = False
    for lineno, line in enumerate(text.splitlines(), 1):
        if IGNORE_LINE_RE.search(line):  # covers ignore-start/-end marker lines too
            if "ignore-start" in line:
                in_ignore = True
            elif "ignore-end" in line:
                in_ignore = False
            continue
        if in_ignore:
            continue
        if NPLLOAD_CLI_RE.search(line):
            add("error", lineno, "legacy `npl-load` CLI line — use NPLLoad/NPLSpec expressions")
        if check_glyphs:
            _check_glyphs_line(line, add, lineno)
        else:
            for m in TAG_RE.finditer(line):
                if m.group(1) == "npl-reflection":
                    add("warning", lineno, "`<npl-reflection>` tag is stale — emit `<npl-ref>`")
        for m in DOT_RE.finditer(line):
            sec, id_ = m.group(1), m.group(2)
            if id_ in FILE_EXT_TOKENS:
                continue  # `pumps.yaml` / `directives.md` are filenames, not load terms
            hint = _id_note(id_)
            add("error", lineno, "legacy dot grammar `%s.%s` — NPLLoad uses `%s#%s`%s" %
                (sec, id_, sec, id_, hint))
        for m in NPLLOAD_RE.finditer(line):
            for term in m.group(2).split():
                _check_term(term, "load", add, lineno)
        for m in NPLSPEC_RE.finditer(line):
            for term in m.group(2).split():
                sec = re.split(r"[:#]", term.lstrip("-"), maxsplit=1)[0]
                if (":" in term or "#" in term) and (sec in registry or sec in section_aliases):
                    _check_term(term, "spec", add, lineno)


def scan_file(path):
    findings = []

    def add(level, line, message):
        findings.append({"file": path, "line": line, "level": level, "message": message})

    try:
        with open(path, encoding="utf-8", errors="replace") as fh:
            scan_text(fh.read(), add)
    except OSError as exc:
        print("check-npl-ids: cannot read %s: %s" % (path, exc), file=sys.stderr)
        sys.exit(2)
    return findings


def main(argv):
    files, conv_dir, as_json, glyphs = [], None, False, False
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == "--conventions":
            i += 1
            if i >= len(argv):
                return _usage()
            conv_dir = argv[i]
        elif a == "--glyphs":
            glyphs = True
        elif a == "--json":
            as_json = True
        elif a in ("-h", "--help"):
            print(__doc__.strip())
            return 0
        elif a.startswith("-"):
            return _usage()
        else:
            files.append(a)
        i += 1
    if not files:
        return _usage()
    conv_dir = conv_dir or os.environ.get("NPL_CONVENTIONS_DIR")
    global registry, aliases, section_aliases, instructional
    global directive_glyphs, prefix_glyphs, canonical_tags, check_glyphs
    check_glyphs = glyphs
    aliases = {s: dict(v) for s, v in BAKED_ALIASES.items()}
    section_aliases = dict(BAKED_SECTION_ALIASES)
    instructional = {s: list(v) for s, v in BAKED_INSTRUCTIONAL.items()}
    directive_glyphs = set(BAKED_DIRECTIVE_GLYPHS)
    prefix_glyphs = set(BAKED_PREFIX_GLYPHS)
    canonical_tags = set(BAKED_TAGS)
    if conv_dir:
        if not os.path.isdir(conv_dir):
            print("check-npl-ids: no such conventions dir: %s" % conv_dir, file=sys.stderr)
            return 2
        data = load_conventions(conv_dir)
        registry = data["registry"] or {k: list(v) for k, v in BAKED_REGISTRY.items()}
        aliases = data["aliases"] or aliases
        section_aliases = data["section_aliases"] or section_aliases
        instructional = data["instructional"] or instructional
        directive_glyphs = data["directive_glyphs"] or directive_glyphs
        prefix_glyphs = data["prefix_glyphs"] or prefix_glyphs
        canonical_tags = data["tags"] or canonical_tags
    else:
        registry = {k: list(v) for k, v in BAKED_REGISTRY.items()}
    findings = []
    for f in files:
        findings.extend(scan_file(f))
    if as_json:
        print(json.dumps(findings, indent=2))
    else:
        for fd in findings:
            print("%s:%d: %s: %s" % (fd["file"], fd["line"], fd["level"].upper(), fd["message"]))
    return 1 if any(fd["level"] == "error" for fd in findings) else 0


def _usage():
    print("usage: check-npl-ids.py FILE... [--conventions DIR] [--glyphs] [--json]", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
