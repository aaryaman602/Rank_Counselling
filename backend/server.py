"""FastAPI server for the Counselling Engine."""
from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, conint, confloat
from typing import Literal, List, Dict, Any
from dotenv import load_dotenv
from pathlib import Path
import logging
import os

from recommender import compute_recommendations, load_config, load_rows

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

app = FastAPI(title="Counselling Engine API")
api_router = APIRouter(prefix="/api")


class RecommendRequest(BaseModel):
    rank: conint(ge=1, le=10_000_000)
    interest_group: Literal["CSE", "Circuital", "Core", "Biotech"]
    branch_priority: confloat(ge=0, le=100)
    campus_priority: confloat(ge=0, le=100)
    fee_sensitivity: confloat(ge=0, le=100)
    risk_appetite: Literal["Conservative", "Balanced", "Aggressive"]
    strict_branch: bool = False


class ExamInfo(BaseModel):
    code: str
    name: str
    enabled: bool
    description: str


@api_router.get("/")
async def root():
    return {"service": "Counselling Engine", "version": "1.0.0", "status": "ok"}


@api_router.get("/exams", response_model=List[ExamInfo])
async def list_exams():
    return [
        ExamInfo(code="VITEEE", name="VITEEE", enabled=True,
                 description="Vellore Institute of Technology Engineering Entrance Examination"),
        ExamInfo(code="BITSAT", name="BITSAT", enabled=False,
                 description="Birla Institute of Technology and Science Admission Test"),
        ExamInfo(code="MET", name="Manipal MET", enabled=False,
                 description="Manipal Entrance Test"),
        ExamInfo(code="JoSAA", name="JoSAA", enabled=False,
                 description="Joint Seat Allocation Authority"),
    ]


@api_router.get("/interest-groups")
async def interest_groups():
    return {"groups": list(load_config()["interest_group_branch_affinity"].keys())}


@api_router.get("/config")
async def get_config():
    return load_config()


@api_router.get("/dataset-summary")
async def dataset_summary() -> Dict[str, Any]:
    rows = load_rows()
    return {
        "row_count": len(rows),
        "campuses": sorted({r["campus"] for r in rows}),
        "branches": sorted({r["branch"] for r in rows}),
        "years": sorted({r["year"] for r in rows}),
    }


@api_router.post("/recommend")
async def recommend(body: RecommendRequest):
    try:
        return compute_recommendations(body.model_dump())
    except Exception as exc:
        logging.exception("recommendation failed")
        raise HTTPException(status_code=500, detail=str(exc)) from exc


app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
logging.basicConfig(level=logging.INFO)
