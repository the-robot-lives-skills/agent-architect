# POD Platform Research (2026)

> Operational comparison of marketplaces vs fulfillment partners for tech/nerd merch.
> Pricing fees: canonical source is `../../trl-conversion-engineer/references/platform-comparison.md`
> Last updated: 2026-08-04
>
> **Product copy (canonical):** `Portfolio/Apps/Creative/PrintOnDemand/docs/platform-research.md`

---

## 1. Two platform kinds (do not conflate)

| Kind | What it is | Who drives traffic | Examples |
|------|------------|--------------------|----------|
| **Marketplace** | Upload art; they list, sell, print, ship | Platform search / discovery | Redbubble, TeePublic, Society6, Amazon Merch |
| **Fulfillment partner** | You own storefront; they print + ship | You (ads, content, SEO, community) | Printify, Printful, Gelato, Gooten, Prodigi |

Industry pattern (Shopify roundups, seller guides 2025–2026):  
**marketplace to discover winners → fulfillment to brand and capture margin.**

---

## 2. Platform matrix

| Platform | Type | Best for | Pros | Cons | Our fit |
|----------|------|----------|------|------|---------|
| **Redbubble** | Marketplace | Passive discovery; tees/mugs/stickers | Zero ops; huge catalog; organic search | Sept 2025 tiers: Standard takes **50% of earnings**; Premium 20%; Pro 0%. Limited branding | **Phase 1 primary** |
| **TeePublic** | Marketplace | Apparel volume | Strong tee/hoodie focus; simpler model | Narrower product range | Phase 1 optional secondary |
| **Amazon Merch on Demand** | Marketplace | Amazon search scale | Built-in Amazon traffic | Application/approval; stricter content | Phase 3 if niche proves |
| **Printify** | Fulfillment | Cost-efficient multi-provider print | Lower base costs; Shopify/Etsy; large catalog | Quality varies by print partner | **Phase 2 default** |
| **Printful** | Fulfillment | Consistent quality + branding | In-house QC; embroidery; packaging options | Higher base cost | Premium apparel / brand lines |
| **Gelato** | Fulfillment | Global local production | Production in 30+ countries; lower ship latency | Regional catalog differences | International shipping secondary |
| **Gooten** | Fulfillment | Homeware / décor | Strong non-apparel | Weaker default for “dev merch” apparel | Mugs/home if needed |
| **Etsy** (+ POD app) | Storefront marketplace | Gift buyers outside tech circles | Search traffic; Printify/Printful apps | Listing + ~6.5% + payments; Offsite Ads at scale | Gift SKUs Phase 2 |

Sources synthesized: Shopify “Best POD companies” (2026), skill platform-comparison (verified 2026-03), Printify/Gelato competitive guides.

---

## 3. Margin reality

| Channel | Economics (approx.) |
|---------|---------------------|
| Redbubble Standard | Artist sets 10–20% markup; platform takes **50% of earnings** (fee cap $150/period) |
| Redbubble Premium / Pro | 20% fee / 0% fee — volume to climb tiers is strategic |
| Printify / Printful + own store | You set retail; **50–100%+ markup** common; you pay for traffic |
| Etsy + POD | ~10–12%+ stack before Offsite Ads |

See conversion-engineer `platform-comparison.md` for fee fields last-verified.

---

## 4. Recommended strategy for this catalog

### Phase 1 — Discovery (weeks 1–8)

```
Redbubble (primary)
  ± TeePublic (optional dual-upload for tees)
Products: tee, mug, sticker
Designs: 15–30 across funny / techy / nerdy / ai-robot / profession
Goal: learn which category × formula sells; no store build yet
```

### Phase 2 — Brand (after ~$500/mo or clear winners)

```
Shopify (or portfolio store) + Printify
Printful for premium hoodies / quality-critical apparel
Optional Gelato for EU/AU latency
Re-list winners with brand packaging + higher margins
Optional Etsy for gift discovery
```

### Phase 3 — Multi-channel

```
Keep marketplaces for long-tail passive sales
Drive content/newsletter traffic to branded store
Expand product types only on proven designs
Consider Amazon Merch if apparel winners are clean IP-safe
```

---

## 5. Decision rules

| Situation | Choose |
|-----------|--------|
| Testing jokes / niches with zero traffic | Redbubble |
| Existing audience / Noizu brand merch | Printify (+ Printful premium) |
| Global customers care about ship time | Gelato as secondary fulfill |
| Non-tech gift shoppers | Etsy + Printify |
| Highest tee volume secondary marketplace | TeePublic |
| Quality-critical hoodie line | Printful |

---

## 6. Product × platform notes

| Product | Phase 1 | Phase 2 |
|---------|---------|---------|
| T-shirts | Redbubble / TeePublic | Printify (cost) or Printful (quality) |
| Mugs | Redbubble | Printify / Gooten |
| Stickers | Redbubble (discovery king) | Printify or keep RB |
| Hoodies | Skip or RB only | Printful preferred |
| Desk mats / cases | After validation | Printify catalog |

---

## 7. Account setup checklist (when ready)

### Redbubble

- [ ] Artist account
- [ ] Understand Standard vs Premium vs Pro earnings
- [ ] Set default markup 10–20% until Premium
- [ ] Enable tee, mug, sticker for new designs
- [ ] Portfolio of 10–20 designs before judging performance

### Printify (Phase 2)

- [ ] Account + Premium only if volume justifies (~$29.99/mo)
- [ ] Connect Shopify and/or Etsy
- [ ] Pick print partners with strong US reviews for apparel
- [ ] Order samples for top 3 designs before scaling ads

### Printful (Phase 2 premium)

- [ ] Account for brand merch line
- [ ] Sample hoodie + tee for quality baseline
- [ ] Branding inserts if ROI positive

---

## 8. Risks & caveats

1. **Redbubble fee tiers (Sept 2025+)** — Standard economics are harsh; plan volume or dual-channel early.
2. **Quality variance on Printify** — always sample the specific print provider, not “Printify” generically.
3. **IP enforcement** — marketplaces auto-flag brand names in titles/tags; keep catalog clean.
4. **Saturation** — generic “programmer humor” is crowded; taxonomy specificity is the moat.
5. **Sample cost** — budget samples before ad spend on branded store.

---

## 9. Cross-links

| Doc | Role |
|-----|------|
| `category-taxonomy.md` | What to design |
| `agent-playbook.md` | How to ideate / list / batch |
| `prompt-library.md` | How to generate art |
| `../assets/project-tracker.md` | Performance tracking |
| `../../trl-conversion-engineer/references/platform-comparison.md` | Canonical fees |

---

*Version: 0.1.0*
