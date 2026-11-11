#!/usr/bin/env python3
"""unittest fixtures for check-npl-ids.py — inline strings written to tempfiles."""
import contextlib
import importlib.util
import io
import os
import shutil
import tempfile
import unittest

_here = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location(
    "check_npl_ids", os.path.join(_here, "check-npl-ids.py"))
chk = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(chk)

CONV_DIR = "/Users/keithbrings/Work/Space/Noizu/Projects/NoizuPromptLingo/conventions"


def run(text, glyphs=False):
    with tempfile.NamedTemporaryFile("w", suffix=".md", delete=False) as fh:
        fh.write(text)
        path = fh.name
    try:
        chk.check_glyphs = glyphs
        return chk.scan_file(path)
    finally:
        os.unlink(path)
        chk.check_glyphs = False


def levels(findings):
    return [(f["level"], f["message"]) for f in findings]


class TestChecker(unittest.TestCase):
    def setUp(self):
        chk.registry = {k: list(v) for k, v in chk.BAKED_REGISTRY.items()}
        chk.aliases = {s: dict(v) for s, v in chk.BAKED_ALIASES.items()}
        chk.section_aliases = dict(chk.BAKED_SECTION_ALIASES)
        chk.instructional = {s: list(v) for s, v in chk.BAKED_INSTRUCTIONAL.items()}
        chk.directive_glyphs = set(chk.BAKED_DIRECTIVE_GLYPHS)
        chk.prefix_glyphs = set(chk.BAKED_PREFIX_GLYPHS)
        chk.canonical_tags = set(chk.BAKED_TAGS)

    # ---------- baseline grammar ----------

    def test_clean_file_passes(self):
        text = (
            'NPLLoad(expression="pumps#reflection syntax#placeholder:+2")\n'
            'spec: "pumps:reflection,intent-declaration"\n'
            "spec: \"syntax:*\"\n"
        )
        self.assertEqual(run(text), [])

    def test_nplspec_colon_form_parsed(self):
        f = run('spec: "pumps:reflection,nonexistent-thing"\n')
        self.assertEqual(len(f), 1)
        self.assertIn("unknown component id `nonexistent-thing`", f[0]["message"])

    def test_mixed_grammar_flagged(self):
        f = run('NPLLoad(expression="pumps:reflection")\n')
        self.assertTrue(any("`#` grammar" in x["message"] for x in f), f)
        f = run('spec: "pumps#reflection"\n')
        self.assertTrue(any("`:` grammar" in x["message"] for x in f), f)

    def test_whole_section_warning(self):
        f = run('NPLLoad(expression="pumps prefixes prompt-sections")\n')
        self.assertEqual(len(f), 3)
        self.assertTrue(all(x["level"] == "warning" for x in f), f)
        self.assertTrue(all("load components, not the section" in x["message"] for x in f))

    def test_legacy_cli_and_dot_grammar(self):
        f = run("npl-load c \"pumps.cot,fences.artifact\"\n")
        self.assertTrue(f[0]["message"].startswith("legacy `npl-load` CLI"))
        self.assertTrue(any("dot grammar `pumps.cot`" in x["message"] for x in f), f)
        self.assertTrue(any("dot grammar `fences.artifact`" in x["message"] for x in f), f)
        f = run("`pumps.reflection` — self-assessment\n")
        self.assertTrue(any("dot grammar `pumps.reflection`" in x["message"] for x in f), f)

    def test_reflection_tag_warning(self):
        f = run("<npl-reflection>\n</npl-reflection>\n")
        self.assertEqual(len(f), 2)
        self.assertTrue(all(x["level"] == "warning" for x in f))
        self.assertIn("<npl-ref>", f[0]["message"])

    # ---------- (a) filename tokens are not dot grammar ----------

    def test_filename_tokens_not_load_terms(self):
        text = ("edit `pumps.yaml` and `declarations.yaml`; see [pumps.md](pumps.md),\n"
                "`loader-mechanics.md`, `scripts/check-npl-ids.py`, run `build.sh`,\n"
                "`render.html`, `npl.yaml` and `prefixes.yml` are the inputs\n")
        self.assertEqual(run(text), [])
        # real dot grammar still errors next to a filename
        f = run("`pumps.cot` and `pumps.yaml`\n")
        self.assertEqual(len(f), 1)
        self.assertIn("dot grammar `pumps.cot`", f[0]["message"])

    # ---------- (b) ignore markers ----------

    def test_ignore_line_marker(self):
        text = ('NPLLoad(expression="pumps#cot")  <!-- npl-lint:ignore -->\n'
                'npl-load c "pumps.cot"\n')  # the marker above covers line 1 only
        f = run(text)
        self.assertTrue(all("cot" not in x["message"] or x["line"] == 2 for x in f), f)
        self.assertEqual(len([x for x in f if x["line"] == 1]), 0)
        self.assertEqual(len([x for x in f if x["line"] == 2]), 2)

    def test_ignore_block_markers(self):
        text = ("<!-- npl-lint:ignore-start -->\n"
                'NPLLoad(expression="pumps#tangent")\n'
                "legacy npl-load line\n"
                "<!-- npl-lint:ignore-end -->\n"
                'NPLLoad(expression="pumps#panel")\n')
        f = run(text)
        self.assertEqual(len(f), 1, f)
        self.assertEqual(f[0]["line"], 5)
        self.assertIn("panel", f[0]["message"])

    # ---------- (c) alias awareness ----------

    def test_component_aliases_warn_prefer_canonical(self):
        for alias, canonical in (("cot", "chain-of-thought"), ("critique", "critical-analysis"),
                                 ("rubric", "evaluation-framework"), ("npl-intent", "intent-declaration"),
                                 ("intent", "intent-declaration"), ("poa", "plan-of-action"),
                                 ("ref", "reflection"), ("flags", "runtime-flags")):
            f = run('NPLLoad(expression="pumps#%s")\n' % alias)
            self.assertEqual(len(f), 1, alias)
            self.assertEqual(f[0]["level"], "warning", alias)
            self.assertIn("alias of `%s`" % canonical, f[0]["message"])
            self.assertIn("prefer canonical", f[0]["message"])

    def test_tangent_panel_stay_errors(self):
        for dead in ("tangent", "panel"):
            f = run('NPLLoad(expression="pumps#%s")\n' % dead)
            self.assertEqual(f[0]["level"], "error")
            self.assertIn("dead id", f[0]["message"])
            self.assertIn("no equivalent", f[0]["message"])

    def test_fences_section_is_legacy_alias_warning(self):
        f = run('NPLLoad(expression="fences")\n')
        self.assertEqual(len(f), 1)
        self.assertEqual(f[0]["level"], "warning")
        self.assertIn("legacy alias of `prompt-sections`", f[0]["message"])
        self.assertIn("loads all 16", f[0]["message"])
        self.assertIn("name components instead", f[0]["message"])

    def test_fences_with_id_checks_prompt_sections(self):
        f = run('NPLLoad(expression="fences#format-prompt-section fences#bogus")\n')
        msgs = [x["message"] for x in f]
        self.assertTrue(any("legacy alias" in m for m in msgs), msgs)
        self.assertTrue(any("unknown component id `bogus`" in m for m in msgs), msgs)
        self.assertFalse(any("format-prompt-section" in m and "unknown" in m for m in msgs), msgs)

    def test_instructional_ids_valid_when_named(self):
        for slug in ("pump-ordering", "reflection-emojis", "mode-registry", "hormone-reference",
                     "threshold-reference", "agent-integration-patterns",
                     "conditional-pump-application", "complex-reasoning-lifecycle",
                     "planning-implementation"):
            f = run('NPLLoad(expression="pumps#%s")\n' % slug)
            self.assertEqual(len(f), 1, slug)
            self.assertEqual(f[0]["level"], "info", slug)
            self.assertIn("instructional", f[0]["message"])
        f = run('spec: "declarations:version-control-rules"\n')
        self.assertEqual([(x["level"], x["message"]) for x in f][0][0], "info")
        # not a component: whole-section loads exclude it, but naming it is valid
        f = run('NPLLoad(expression="pumps#totally-bogus")\n')
        self.assertEqual(f[0]["level"], "error")

    # ---------- (d) --glyphs + tag check ----------

    def test_glyph_check_off_by_default(self):
        self.assertEqual(run("invented ⟪✂️: snip⟫ and 📃➤ task here\n"), [])

    def test_invented_glyphs_flagged(self):
        f = run("invented directive form ⟪✂️: snip⟫\n", glyphs=True)
        self.assertEqual(len(f), 1)
        self.assertEqual(f[0]["level"], "error")
        self.assertIn("⟪✂️:", f[0]["message"])
        f = run("⟪📐: layout⟫\n", glyphs=True)
        self.assertTrue(any("invented directive glyph" in x["message"] for x in f), f)
        f = run("📃➤ Summarize this\n", glyphs=True)
        self.assertTrue(any("invented prefix glyph" in x["message"] for x in f), f)

    def test_real_glyphs_pass(self):
        text = ("⟪⬜: task | details⟫  ⟪▦: (name:left) | data⟫  ⟪📊: mermaid flowchart | x⟫\n"
                "⟪🆔: entity⟫ ⟪📖: note⟫ ⟪📂:{user}⟫ ⟪➤: instruction | elab⟫\n"
                "❓➤ question · 🗣️❓➤ riddle · 📄➤ summarize · 🏷️➤ classify · 🧪➤ extract\n")
        self.assertEqual(run(text, glyphs=True), [])

    def test_unknown_tag_warning_with_glyphs(self):
        f = run("<npl-reflection> old tag <npl-widget> invented\n", glyphs=True)
        self.assertEqual(len(f), 2)
        self.assertTrue(all(x["level"] == "warning" for x in f))
        self.assertIn("<npl-ref>", f[0]["message"])
        self.assertIn("<npl-widget>", f[1]["message"])
        self.assertIn("not a canonical emitted tag", f[1]["message"])
        # canonical tags stay silent
        self.assertEqual(run('<npl-prompt-section type="example">\n<npl-ref>\n</npl-ref>\n',
                             glyphs=True), [])

    # ---------- exit codes ----------

    def test_exit_codes(self):
        with tempfile.NamedTemporaryFile("w", suffix=".md", delete=False) as fh:
            fh.write('NPLLoad(expression="pumps prefixes")\n')
            warn_path = fh.name
        with tempfile.NamedTemporaryFile("w", suffix=".md", delete=False) as fh:
            fh.write('NPLLoad(expression="pumps#tangent")\n')
            err_path = fh.name
        try:
            quiet = contextlib.redirect_stdout(io.StringIO())
            with quiet:
                self.assertEqual(chk.main([warn_path]), 0)   # warnings alone exit 0
            with quiet:
                self.assertEqual(chk.main([err_path]), 1)    # errors exit 1
            self.assertEqual(chk.main([]), 2)                # usage (stderr only)
        finally:
            os.unlink(warn_path)
            os.unlink(err_path)

    # ---------- conventions-driven data ----------

    @unittest.skipIf(not os.path.isdir(CONV_DIR), "conventions dir absent")
    def test_registry_from_conventions_equals_baked(self):
        built = chk.build_registry_from_conventions(CONV_DIR)
        self.assertEqual(
            {k: sorted(v) for k, v in built.items()},
            {k: sorted(v) for k, v in chk.BAKED_REGISTRY.items()},
        )
        self.assertEqual(sum(len(v) for v in built.values()), 77)

    @unittest.skipIf(not os.path.isdir(CONV_DIR), "conventions dir absent")
    def test_conventions_glyph_and_instructional_extraction(self):
        data = chk.load_conventions(CONV_DIR)
        self.assertIn("pump-ordering", data["instructional"].get("pumps", []))
        self.assertIn("version-control-rules", data["instructional"].get("declarations", []))
        self.assertIn("⬜", data["directive_glyphs"])
        self.assertIn("📊", data["directive_glyphs"])
        self.assertIn("🗣❓", {g for g in data["prefix_glyphs"]})
        self.assertIn("📄", data["prefix_glyphs"])
        self.assertNotIn("✂", data["directive_glyphs"])
        self.assertIn("npl-prompt-section", data["tags"])
        self.assertNotIn("npl-reflection", data["tags"])
        self.assertEqual(data["section_aliases"].get("fences"), "prompt-sections")

    def test_conventions_aliases_and_section_aliases_read_from_yaml(self):
        tmp = tempfile.mkdtemp()
        try:
            with open(os.path.join(tmp, "pumps.yaml"), "w") as fh:
                fh.write(
                    "components:\n"
                    "- name: chain-of-thought\n"
                    "  slug: chain-of-thought\n"
                    "  aliases: [cot, thought-trail]\n"
                    "  labels:\n"
                    "  - reasoning\n"
                    "instructional:\n"
                    "- name: Pump Ordering\n"
                    "  slug: pump-ordering\n"
                    "  content: |\n"
                    "    | a | b |\n"
                )
            with open(os.path.join(tmp, "npl.yaml"), "w") as fh:
                fh.write("/npl:\n  section_aliases: { fences: prompt-sections }\n")
            data = chk.load_conventions(tmp)
            self.assertEqual(data["aliases"]["pumps"]["cot"], "chain-of-thought")
            self.assertEqual(data["aliases"]["pumps"]["thought-trail"], "chain-of-thought")
            self.assertEqual(data["instructional"]["pumps"], ["pump-ordering"])
            self.assertEqual(data["section_aliases"], {"fences": "prompt-sections"})
        finally:
            shutil.rmtree(tmp)


if __name__ == "__main__":
    unittest.main()
