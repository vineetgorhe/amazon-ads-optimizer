import random

CATEGORY_KEYWORDS: dict[str, list[dict[str, str]]] = {
    "Electronics": [
        {"keyword": "wireless earbuds", "subcategory": "Audio"},
        {"keyword": "bluetooth headphones", "subcategory": "Audio"},
        {"keyword": "noise cancelling headphones", "subcategory": "Audio"},
        {"keyword": "portable charger 20000mah", "subcategory": "Accessories"},
        {"keyword": "usb c hub adapter", "subcategory": "Accessories"},
        {"keyword": "smart watch fitness", "subcategory": "Wearables"},
        {"keyword": "wireless charging pad", "subcategory": "Accessories"},
        {"keyword": "laptop stand adjustable", "subcategory": "Accessories"},
        {"keyword": "mechanical keyboard", "subcategory": "Peripherals"},
        {"keyword": "gaming mouse wireless", "subcategory": "Peripherals"},
        {"keyword": "4k webcam streaming", "subcategory": "Peripherals"},
        {"keyword": "bluetooth speaker waterproof", "subcategory": "Audio"},
        {"keyword": "tablet stand holder", "subcategory": "Accessories"},
        {"keyword": "fast charger iphone", "subcategory": "Accessories"},
        {"keyword": "smart home hub", "subcategory": "Smart Home"},
        {"keyword": "ring doorbell camera", "subcategory": "Smart Home"},
        {"keyword": "wireless mouse ergonomic", "subcategory": "Peripherals"},
        {"keyword": "hdmi cable 4k", "subcategory": "Cables"},
        {"keyword": "power strip surge protector", "subcategory": "Accessories"},
        {"keyword": "monitor arm desk mount", "subcategory": "Accessories"},
    ],
    "Health & Fitness": [
        {"keyword": "protein powder whey", "subcategory": "Supplements"},
        {"keyword": "creatine monohydrate", "subcategory": "Supplements"},
        {"keyword": "pre workout supplement", "subcategory": "Supplements"},
        {"keyword": "yoga mat thick", "subcategory": "Equipment"},
        {"keyword": "resistance bands set", "subcategory": "Equipment"},
        {"keyword": "adjustable dumbbells", "subcategory": "Equipment"},
        {"keyword": "foam roller muscle", "subcategory": "Recovery"},
        {"keyword": "massage gun deep tissue", "subcategory": "Recovery"},
        {"keyword": "fitness tracker watch", "subcategory": "Wearables"},
        {"keyword": "jump rope weighted", "subcategory": "Equipment"},
        {"keyword": "kettlebell adjustable", "subcategory": "Equipment"},
        {"keyword": "pull up bar doorway", "subcategory": "Equipment"},
        {"keyword": "water bottle stainless", "subcategory": "Hydration"},
        {"keyword": "electrolyte powder", "subcategory": "Supplements"},
        {"keyword": "collagen peptides powder", "subcategory": "Supplements"},
        {"keyword": "running shoes cushioned", "subcategory": "Footwear"},
        {"keyword": "compression socks running", "subcategory": "Apparel"},
        {"keyword": "gym bag duffle", "subcategory": "Accessories"},
        {"keyword": "blender bottle shaker", "subcategory": "Hydration"},
        {"keyword": "ab roller wheel", "subcategory": "Equipment"},
    ],
    "Home & Kitchen": [
        {"keyword": "air fryer large capacity", "subcategory": "Appliances"},
        {"keyword": "instant pot pressure cooker", "subcategory": "Appliances"},
        {"keyword": "coffee maker drip", "subcategory": "Appliances"},
        {"keyword": "nonstick pan set", "subcategory": "Cookware"},
        {"keyword": "knife set kitchen block", "subcategory": "Cutlery"},
        {"keyword": "vacuum cleaner cordless", "subcategory": "Cleaning"},
        {"keyword": "robot vacuum mop", "subcategory": "Cleaning"},
        {"keyword": "bed sheets queen", "subcategory": "Bedding"},
        {"keyword": "memory foam pillow", "subcategory": "Bedding"},
        {"keyword": "shower curtain liner", "subcategory": "Bath"},
        {"keyword": "storage containers food", "subcategory": "Organization"},
        {"keyword": "cutting board bamboo", "subcategory": "Cutlery"},
        {"keyword": "blender smoothie maker", "subcategory": "Appliances"},
        {"keyword": "toaster oven countertop", "subcategory": "Appliances"},
        {"keyword": "dish drying rack", "subcategory": "Organization"},
        {"keyword": "trash can touchless", "subcategory": "Organization"},
        {"keyword": "laundry detergent pods", "subcategory": "Cleaning"},
        {"keyword": "candle scented soy", "subcategory": "Decor"},
        {"keyword": "throw blanket couch", "subcategory": "Decor"},
        {"keyword": "wall shelves floating", "subcategory": "Decor"},
    ],
    "Beauty & Personal Care": [
        {"keyword": "vitamin c serum face", "subcategory": "Skincare"},
        {"keyword": "retinol cream anti aging", "subcategory": "Skincare"},
        {"keyword": "hyaluronic acid serum", "subcategory": "Skincare"},
        {"keyword": "sunscreen spf 50 face", "subcategory": "Skincare"},
        {"keyword": "face moisturizer daily", "subcategory": "Skincare"},
        {"keyword": "hair dryer professional", "subcategory": "Hair Care"},
        {"keyword": "curling iron ceramic", "subcategory": "Hair Care"},
        {"keyword": "dry shampoo spray", "subcategory": "Hair Care"},
        {"keyword": "makeup brush set", "subcategory": "Makeup"},
        {"keyword": "foundation full coverage", "subcategory": "Makeup"},
        {"keyword": "mascara waterproof", "subcategory": "Makeup"},
        {"keyword": "lip gloss set", "subcategory": "Makeup"},
        {"keyword": "electric toothbrush sonic", "subcategory": "Oral Care"},
        {"keyword": "teeth whitening strips", "subcategory": "Oral Care"},
        {"keyword": "deodorant natural aluminum free", "subcategory": "Body Care"},
        {"keyword": "body lotion moisturizing", "subcategory": "Body Care"},
        {"keyword": "nail polish gel kit", "subcategory": "Nails"},
        {"keyword": "face wash cleanser", "subcategory": "Skincare"},
        {"keyword": "eye cream dark circles", "subcategory": "Skincare"},
        {"keyword": "perfume women long lasting", "subcategory": "Fragrance"},
    ],
    "Pets": [
        {"keyword": "dog food grain free", "subcategory": "Dog Food"},
        {"keyword": "dog treats training", "subcategory": "Dog Treats"},
        {"keyword": "dog bed orthopedic", "subcategory": "Dog Beds"},
        {"keyword": "dog harness no pull", "subcategory": "Dog Gear"},
        {"keyword": "dog toys indestructible", "subcategory": "Dog Toys"},
        {"keyword": "cat litter clumping", "subcategory": "Cat Litter"},
        {"keyword": "cat tree tower", "subcategory": "Cat Furniture"},
        {"keyword": "cat food wet grain free", "subcategory": "Cat Food"},
        {"keyword": "cat toys interactive", "subcategory": "Cat Toys"},
        {"keyword": "pet camera treat dispenser", "subcategory": "Tech"},
        {"keyword": "dog crate foldable", "subcategory": "Dog Gear"},
        {"keyword": "flea tick prevention dog", "subcategory": "Health"},
        {"keyword": "dog shampoo oatmeal", "subcategory": "Grooming"},
        {"keyword": "cat scratching post", "subcategory": "Cat Furniture"},
        {"keyword": "pet water fountain", "subcategory": "Accessories"},
        {"keyword": "dog leash retractable", "subcategory": "Dog Gear"},
        {"keyword": "puppy training pads", "subcategory": "Training"},
        {"keyword": "fish tank starter kit", "subcategory": "Aquarium"},
        {"keyword": "bird cage large", "subcategory": "Bird"},
        {"keyword": "dog dental chews", "subcategory": "Dog Treats"},
    ],
    "Office & School": [
        {"keyword": "standing desk electric", "subcategory": "Desks"},
        {"keyword": "ergonomic office chair", "subcategory": "Chairs"},
        {"keyword": "monitor riser stand", "subcategory": "Accessories"},
        {"keyword": "desk organizer drawer", "subcategory": "Organization"},
        {"keyword": "planner 2025 daily", "subcategory": "Stationery"},
        {"keyword": "notebook spiral college", "subcategory": "Stationery"},
        {"keyword": "pen set gel ink", "subcategory": "Writing"},
        {"keyword": "highlighter set pastel", "subcategory": "Writing"},
        {"keyword": "whiteboard magnetic", "subcategory": "Boards"},
        {"keyword": "label maker machine", "subcategory": "Organization"},
        {"keyword": "file folders hanging", "subcategory": "Organization"},
        {"keyword": "desk lamp led adjustable", "subcategory": "Lighting"},
        {"keyword": "backpack laptop 15 inch", "subcategory": "Bags"},
        {"keyword": "printer wireless color", "subcategory": "Equipment"},
        {"keyword": "paper shredder cross cut", "subcategory": "Equipment"},
        {"keyword": "sticky notes bulk", "subcategory": "Stationery"},
        {"keyword": "calculator scientific", "subcategory": "Equipment"},
        {"keyword": "webcam hd 1080p", "subcategory": "Tech"},
        {"keyword": "noise cancelling headset", "subcategory": "Tech"},
        {"keyword": "cable management clips", "subcategory": "Organization"},
    ],
}


def rand(min_val: float, max_val: float) -> float:
    return random.uniform(min_val, max_val)


def pick(items: list):
    return random.choice(items)


def generate_keywords(category: str) -> list[dict]:
    kw_list = CATEGORY_KEYWORDS.get(category, CATEGORY_KEYWORDS["Electronics"])
    return [
        {
            "keyword": k["keyword"],
            "category": k["subcategory"],
            "searchVolume": round(rand(1000, 120000)),
            "competition": pick(["low", "medium", "high"]),
            "cpc": round(rand(0.35, 8.50), 2),
            "trendDirection": pick(["up", "down", "stable"]),
            "trendPercent": round(rand(-25, 45), 1),
            "relevanceScore": round(rand(0.4, 0.98), 2),
        }
        for k in kw_list
    ]


def generate_budget_allocations(keywords: list[dict]) -> list[dict]:
    match_types = ["exact", "phrase", "broad"]
    allocations = []

    for kw in keywords:
        selected = [mt for mt in match_types if random.random() > 0.3]
        if not selected:
            selected = ["exact"]

        for mt in selected:
            budget_mult = 1.2 if mt == "exact" else 0.9 if mt == "phrase" else 0.6
            daily_budget = round(kw["cpc"] * rand(8, 25) * budget_mult, 2)
            suggested_bid = round(kw["cpc"] * rand(0.8, 1.3), 2)
            expected_impressions = round(kw["searchVolume"] * rand(0.02, 0.12))
            ctr = rand(0.03, 0.12) if mt == "exact" else rand(0.02, 0.08) if mt == "phrase" else rand(0.01, 0.05)
            expected_clicks = round(expected_impressions * ctr)

            allocations.append({
                "keyword": kw["keyword"],
                "matchType": mt,
                "dailyBudget": daily_budget,
                "suggestedBid": suggested_bid,
                "expectedImpressions": expected_impressions,
                "expectedClicks": expected_clicks,
                "expectedCtr": round(ctr, 4),
            })

    return allocations


def generate_optimizer_results(allocations: list[dict]) -> list[dict]:
    results = []
    for a in allocations:
        bid_mult = round(rand(0.6, 2.2), 2)
        base_roas = rand(2.5, 7) if a["matchType"] == "exact" else rand(1.5, 5.5) if a["matchType"] == "phrase" else rand(0.8, 4)
        roas_adj = rand(0.7, 1.0) if bid_mult > 1.3 else rand(1.0, 1.4) if bid_mult < 0.8 else 1
        projected_roas = round(base_roas * roas_adj, 2)
        projected_spend = round(a["dailyBudget"] * 30 * bid_mult)
        projected_revenue = round(projected_spend * projected_roas)
        confidence = round(rand(0.55, 0.95), 2)

        results.append({
            "keyword": a["keyword"],
            "matchType": a["matchType"],
            "bidMultiplier": bid_mult,
            "projectedRoas": projected_roas,
            "projectedRevenue": projected_revenue,
            "projectedSpend": projected_spend,
            "confidenceScore": confidence,
        })

    return results


def generate_waste_keywords(optimizer_results: list[dict]) -> list[dict]:
    low_performers = sorted(
        [r for r in optimizer_results if r["projectedRoas"] < 2.0],
        key=lambda r: r["projectedRoas"],
    )[:max(3, len(optimizer_results) // 5)]

    reasons = [
        "ROAS consistently below target threshold",
        "High spend with minimal conversions",
        "Click-through rate declining over 30 days",
        "Cost per acquisition exceeds product margin",
        "Broad match cannibalizing exact match traffic",
        "Search term report shows irrelevant queries",
        "Conversion rate dropped below 1%",
        "Competition increased CPC beyond profitable range",
    ]

    return [
        {
            "keyword": r["keyword"],
            "matchType": r["matchType"],
            "spend": r["projectedSpend"],
            "conversions": round(rand(0, 5)),
            "roas": r["projectedRoas"],
            "reason": pick(reasons),
            "action": "pause" if r["projectedRoas"] < 0.8 else "negate" if r["projectedRoas"] < 1.2 else "reduce_bid",
            "savingsEstimate": round(r["projectedSpend"] * rand(0.4, 0.8)),
        }
        for r in low_performers
    ]


def generate_executive_summary(
    keywords: list[dict],
    optimizer_results: list[dict],
    waste_keywords: list[dict],
) -> dict:
    waste_set = {(w["keyword"], w["matchType"]) for w in waste_keywords}
    active = [r for r in optimizer_results if (r["keyword"], r["matchType"]) not in waste_set]

    total_spend = sum(r["projectedSpend"] for r in active)
    total_revenue = sum(r["projectedRevenue"] for r in active)
    total_savings = sum(w["savingsEstimate"] for w in waste_keywords)

    top_performers = sorted(active, key=lambda r: r["projectedRoas"], reverse=True)[:5]

    return {
        "totalBudget": total_spend,
        "projectedRevenue": total_revenue,
        "projectedRoas": round(total_revenue / total_spend, 2) if total_spend else 0,
        "activeKeywords": len(active),
        "prunedKeywords": len(waste_keywords),
        "estimatedSavings": total_savings,
        "topPerformers": [
            {"keyword": r["keyword"], "projectedRoas": r["projectedRoas"]}
            for r in top_performers
        ],
        "recommendations": [
            f'Increase budget allocation for "{top_performers[0]["keyword"]}" \u2014 projected {top_performers[0]["projectedRoas"]:.1f}x ROAS with high confidence.' if top_performers else "No top performers identified.",
            f'Pause {sum(1 for w in waste_keywords if w["action"] == "pause")} keyword(s) immediately to reclaim ${round(total_savings * 0.6):,} in monthly spend.',
            "Shift broad match budgets to exact and phrase match types where ROAS is 40-60% higher on average.",
            "Test dayparting for top 5 keywords \u2014 peak conversion windows suggest 20% efficiency gains.",
            "Add negative keywords from waste watcher findings to prevent spend leakage on irrelevant queries.",
            "Re-evaluate bid multipliers monthly; the ML model shows confidence degrades beyond 45-day windows.",
        ],
    }
