"""推薦 v1（規則式）。explore 功能定案後再實作。"""

from fastapi import APIRouter

router = APIRouter(prefix="/recommend", tags=["recommend"])
