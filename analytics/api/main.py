from contextlib import asynccontextmanager
from fastapi import FastAPI
from utils.data_loader import load_data
from api.routes import router
from fastapi.middleware.cors import CORSMiddleware

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.data = load_data()
    print("F1 datasets loaded successfully.")
    yield

app = FastAPI(
    title="Race Trace API",
    description="F1 Analytics API for TelemetriX",
    version="1.0.0",
    lifespan=lifespan
)

@app.api_route("/health", methods=["GET", "HEAD"])
def health():
    return {"status": "ok"}


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://telemetrix-a6up.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")
