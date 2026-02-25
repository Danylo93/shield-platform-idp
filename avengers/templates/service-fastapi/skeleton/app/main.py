import logging
import os
from fastapi import FastAPI, Response
from prometheus_client import CONTENT_TYPE_LATEST, Counter, generate_latest

from app.observability import init_observability


app = FastAPI(title="${{ values.name }}", version="0.1.0")
init_observability(app)
logger = logging.getLogger(__name__)

request_counter = Counter(
    "http_requests_total",
    "Total HTTP requests",
    ["method", "path", "status"],
)


@app.get("/healthz")
def healthz() -> dict:
    request_counter.labels("GET", "/healthz", "200").inc()
    return {"status": "ok"}


@app.get("/readyz")
def readyz() -> dict:
    request_counter.labels("GET", "/readyz", "200").inc()
    return {"status": "ready"}


@app.get("/")
def root() -> dict:
    request_counter.labels("GET", "/", "200").inc()
    logger.info("request served", extra={"service": "${{ values.name }}"})
    return {
        "service": "${{ values.name }}",
        "owner": "${{ values.owner }}",
        "cloudProvider": "${{ values.cloudProvider }}",
        "region": "${{ values.region }}",
        "environment": os.getenv("APP_ENV", "dev"),
    }


@app.get("/metrics")
def metrics() -> Response:
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)
