from contextlib import asynccontextmanager
from fastapi import FastAPI
from utils.data_loader import load_data
from api.routes import router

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

app.include_router(router, prefix="/api")
