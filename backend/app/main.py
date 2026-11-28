
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import tickets
from app.routers import auth
from app.routers import users


app = FastAPI(
    title="SupportDesk API",
    description="Customer Support Ticket Management API",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok"}


app.include_router(tickets.router)
app.include_router(auth.router)
app.include_router(users.router)
