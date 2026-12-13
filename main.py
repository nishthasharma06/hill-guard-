
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="HILLGUARD AI",
    description="Flash Flood Monitoring Demo for Hilly Regions",
    version="1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "project": "HILLGUARD AI",
        "message": "Backend is running successfully!"
    }


@app.get("/api/health")
def health():
    return {"status": "healthy"}


@app.get("/api/dashboard")
def dashboard():
    return {
        "total_villages": 5,
        "high_risk": 1,
        "medium_risk": 2,
        "low_risk": 2,
        "rainfall": [20, 35, 45, 60, 40, 75, 55],
        "locations": [
            {"name": "Joshimath", "lat": 30.56, "lng": 79.56},
            {"name": "Chamoli", "lat": 30.40, "lng": 79.32},
            {"name": "Uttarkashi", "lat": 30.73, "lng": 78.45},
            {"name": "Rudraprayag", "lat": 30.28, "lng": 78.98},
            {"name": "Badrinath", "lat": 30.74, "lng": 79.49}
        ]
    }


@app.get("/api/sensors")
def sensors():
    return [
        {
            "id": 1,
            "name": "Joshimath",
            "rainfall": 75,
            "soil_moisture": 82,
            "status": "Online"
        },
        {
            "id": 2,
            "name": "Chamoli",
            "rainfall": 35,
            "soil_moisture": 45,
            "status": "Online"
        },
        {
            "id": 3,
            "name": "Uttarkashi",
            "rainfall": 60,
            "soil_moisture": 72,
            "status": "Online"
        }
    ]


@app.get("/api/alerts")
def alerts():
    return [
        {
            "id": 1,
            "village": "Joshimath",
            "level": "HIGH",
            "message": "Demo: elevated rainfall and soil moisture."
        },
        {
            "id": 2,
            "village": "Uttarkashi",
            "level": "MEDIUM",
            "message": "Demo: continue monitoring conditions."
        }
    ]
