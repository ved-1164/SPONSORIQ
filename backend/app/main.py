import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from app.config import settings
from app.api.routes import api_router
from app.api.agent_routes import agent_router
from app.database import engine, Base
from app.ingestion.ingest_raw import ingest_all

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="SPONSORIQ — AI-Powered Sponsorship Growth Intelligence Platform (Fugacity 2026)"
)

# CORS configuration for development and deployment
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(api_router, prefix="/api")
app.include_router(agent_router, prefix="/api/agent")

@app.on_event("startup")
def startup_event():
    # Guarantee tables are created and populated
    Base.metadata.create_all(bind=engine)
    try:
        from app.database import SessionLocal
        from app.models.raw_models import RawBrand
        from app.models.operational_models import OperationalPayment
        session = SessionLocal()
        if session.query(RawBrand).count() == 0:
            print("Database empty on startup; triggering initial ingestion...")
            ingest_all()
        elif session.query(OperationalPayment).count() == 0:
            print("Operational collections empty on startup; seeding payments and tasks...")
            ingest_all()
        session.close()
    except Exception as e:
        print("Startup ingestion check note:", e)

@app.get("/health")
def health():
    return {"status": "healthy", "version": settings.VERSION}

# Locate compiled frontend assets for unified deployment (Render / Production)
_possible_dist_dirs = [
    os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist")),
    os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")),
    os.path.abspath(os.path.join(os.getcwd(), "frontend", "dist")),
]
frontend_dist = next((d for d in _possible_dist_dirs if os.path.isdir(d)), None)

if frontend_dist:
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.isdir(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/")
    def serve_root():
        return FileResponse(os.path.join(frontend_dist, "index.html"))

    @app.get("/{full_path:path}")
    def serve_frontend(full_path: str):
        # Don't intercept API routes or documentation
        if full_path.startswith("api") or full_path in ["health", "docs", "openapi.json", "redoc"]:
            raise HTTPException(status_code=404, detail="Not Found")
        file_path = os.path.join(frontend_dist, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_dist, "index.html"))
else:
    @app.get("/")
    def root():
        return {
            "platform": "SPONSORIQ",
            "description": "AI-Powered Sponsorship Growth Intelligence Platform",
            "event": settings.EVENT_NAME,
            "currency": settings.CURRENCY,
            "status": "online",
            "docs": "/docs"
        }
