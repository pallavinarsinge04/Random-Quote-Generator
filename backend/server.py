from fastapi import FastAPI, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random
import os
import logging
from typing import Set

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ---------------- QUOTES DATA ----------------
QUOTES = [
    {"text": "The only way to do great work is to love what you do.", "author": "Steve Jobs"},
    {"text": "In the middle of difficulty lies opportunity.", "author": "Albert Einstein"},
    {"text": "Life is what happens when you're busy making other plans.", "author": "John Lennon"},
    {"text": "Be the change that you wish to see in the world.", "author": "Mahatma Gandhi"},
    {"text": "The future belongs to those who believe in the beauty of their dreams.", "author": "Eleanor Roosevelt"},
    {"text": "It does not matter how slowly you go as long as you do not stop.", "author": "Confucius"},
    {"text": "Everything you can imagine is real.", "author": "Pablo Picasso"},
    {"text": "What we think, we become.", "author": "Buddha"},
    {"text": "The unexamined life is not worth living.", "author": "Socrates"},
    {"text": "Happiness depends upon ourselves.", "author": "Aristotle"},
    {"text": "You miss 100% of the shots you don’t take.", "author": "Wayne Gretzky"},
    {"text": "Stay hungry. Stay foolish.", "author": "Steve Jobs"},
]

# Track used quotes (IMPORTANT FIX)
used_quotes: Set[str] = set()

# ---------------- MODEL ----------------
class Quote(BaseModel):
    text: str
    author: str

# ---------------- ROUTES ----------------
@api_router.get("/")
async def root():
    return {"message": "Random Quote Generator API"}

@api_router.get("/quotes/random", response_model=Quote)
async def get_random_quote():
    global used_quotes

    available = [q for q in QUOTES if q["text"] not in used_quotes]

    # reset when all used
    if not available:
        used_quotes = set()
        available = QUOTES

    quote = random.choice(available)
    used_quotes.add(quote["text"])

    return quote

@api_router.get("/quotes/count")
async def get_quotes_count():
    return {"count": len(QUOTES)}

# ---------------- APP SETUP ----------------
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)