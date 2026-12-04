
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import engine, get_db, Base
import models

from auth import router as auth_router
from profile import router as profile_router
from hostels import router as hostels_router
from bookings import router as bookings_router


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="HostelHub API",
    description="Backend API for HostelHub",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "https://hostel-hub-chi-sepia.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(hostels_router)
app.include_router(bookings_router)


@app.get("/")
def home():
    return {"message": "Welcome to HostelHub API"}


@app.get("/health")
def health_check():
    return {"status": "running"}


@app.get("/database-check")
def database_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {
        "status": "success",
        "message": "HostelHub connected to PostgreSQL!"
    }


@app.get("/tables-check")
def tables_check(db: Session = Depends(get_db)):
    result = db.execute(text("""
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
        ORDER BY tablename
    """))

    return {
        "tables": [row[0] for row in result]
    }
