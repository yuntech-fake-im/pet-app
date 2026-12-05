from fastapi import FastAPI

from api.routers import ai, recommend

app = FastAPI(title="pet-app API")
app.include_router(ai.router)
app.include_router(recommend.router)


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}
