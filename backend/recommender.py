
"""Recommendation engine for the Counselling Engine (VITEEE V1)."""

import csv
import json
import statistics
from pathlib import Path
from typing import List, Dict, Any

ROOT_DIR = Path(__file__).parent
DATA_CSV = ROOT_DIR / "data" / "viteee_cutoffs.csv"
CONFIG_JSON = ROOT_DIR / "config.json"


def load_config() -> Dict[str, Any]:
    with open(CONFIG_JSON, "r") as f:
        return json.load(f)




def load_rows() -> List[Dict[str, Any]]:
    rows: List[Dict[str, Any]] = []

    with open(DATA_CSV, "r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)

        if reader.fieldnames:
            reader.fieldnames = [
                name.strip().lstrip("\ufeff")
                for name in reader.fieldnames
            ]

        for r in reader:
            rows.append({
                "year": int(r["year"]),
                "campus": r["campus"].strip(),
                "branch": r["branch"].strip(),
                "category": int(r["category"]),
                "closing_rank": int(r["closing_rank"]),
                "annual_fee": int(r["annual_fee"]),
            })

    return rows


def group_history(rows: List[Dict[str, Any]]):
    grouped: Dict[tuple, Dict[str, Any]] = {}

    for r in rows:
        key = (r["campus"], r["branch"], r["category"])
        e = grouped.setdefault(
            key, {"ranks": [], "fees": [], "years": []}
        )
        e["ranks"].append(r["closing_rank"])
        e["fees"].append(r["annual_fee"])
        e["years"].append(r["year"])

    out = {}
    for key, e in grouped.items():
        out[key] = {
            "min_cutoff": min(e["ranks"]),
            "max_cutoff": max(e["ranks"]),
            "avg_cutoff": int(statistics.mean(e["ranks"])),
            "annual_fee": int(statistics.mean(e["fees"])),
            "years_available": sorted(set(e["years"])),
        }

    return out


def classify_risk(
    user_rank: int,
    avg_cutoff: int,
    thresholds: Dict[str, float]
) -> str:
    if user_rank <= avg_cutoff * thresholds["safe"]:
        return "Safe"
    if user_rank <= avg_cutoff * thresholds["moderate"]:
        return "Moderate"
    if user_rank <= avg_cutoff * thresholds["risky"]:
        return "Risky"
    return "Dream"


def compute_recommendations(payload: Dict[str, Any]) -> Dict[str, Any]:
    cfg = load_config()
    history = group_history(load_rows())

    user_rank = payload["rank"]
    interest_group = payload["interest_group"]
    branch_priority = float(payload["branch_priority"])
    campus_priority = float(payload["campus_priority"])
    fee_sensitivity = float(payload["fee_sensitivity"])
    risk_appetite = payload["risk_appetite"]
    strict_branch = bool(payload["strict_branch"])

    total = branch_priority + campus_priority + fee_sensitivity

    if total <= 0:
        branch_w = campus_w = fee_w = 1 / 3
    else:
        branch_w = branch_priority / total
        campus_w = campus_priority / total
        fee_w = fee_sensitivity / total

    affinity_map = cfg["interest_group_branch_affinity"].get(
        interest_group, {}
    )
    campus_scores = cfg["campus_scores"]
    fee_cat_scores = cfg["fee_category_scores"]
    risk_thresh = cfg["risk_thresholds"]
    prob_scores = cfg["probability_scores"]
    weights_final = cfg["final_score_weights"]
    strict_penalty = cfg["strict_branch_penalty"]
    strict_cutoff = cfg["strict_branch_affinity_cutoff"]
    top_n = cfg.get("top_n", 10)

    results = []

    for (campus, branch, category), stats in history.items():
        affinity = affinity_map.get(branch, 0.10)
        branch_score = affinity * branch_priority
        campus_score_raw = campus_scores.get(campus, 50)
        fee_score_raw = fee_cat_scores.get(str(category), 50)

        preference_score = (
            branch_w * branch_score
            + campus_w * campus_score_raw
            + fee_w * fee_score_raw
        )

        risk = classify_risk(
            user_rank, stats["avg_cutoff"], risk_thresh
        )
        probability_score = prob_scores.get(risk, 20)

        final_score = (
            weights_final["preference"] * preference_score
            + weights_final["probability"] * probability_score
        )

        if strict_branch and affinity < strict_cutoff:
            final_score *= strict_penalty

        results.append({
            "campus": campus,
            "branch": branch,
            "category": category,
            "annual_fee": stats["annual_fee"],
            "min_cutoff": stats["min_cutoff"],
            "max_cutoff": stats["max_cutoff"],
            "avg_cutoff": stats["avg_cutoff"],
            "years_available": stats["years_available"],
            "risk": risk,
            "probability_score": probability_score,
            "branch_score": round(branch_score, 1),
            "campus_score": round(campus_score_raw, 1),
            "fee_score": round(fee_score_raw, 1),
            "preference_score": round(preference_score, 1),
            "final_score": round(final_score, 1),
        })

    if risk_appetite == "Conservative":
        results = [r for r in results if r["risk"] != "Dream"]

    elif risk_appetite == "Aggressive":
        for r in results:
            if r["risk"] in ("Risky", "Dream"):
                r["final_score"] = round(
                    r["final_score"] * 1.10, 1
                )

    results.sort(key=lambda x: x["final_score"], reverse=True)
    top = results[:top_n]

    for idx, r in enumerate(top, start=1):
        r["rank_position"] = idx

    return {
        "weights_used": {
            "branch_weight": round(branch_w, 3),
            "campus_weight": round(campus_w, 3),
            "fee_weight": round(fee_w, 3),
            "preference_vs_probability": weights_final,
        },
        "input_echo": payload,
        "total_options_evaluated": len(history),
        "recommendations": top,
    }
