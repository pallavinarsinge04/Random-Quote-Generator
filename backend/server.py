
from fastapi import FastAPI, APIRouter, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import random
from pathlib import Path
from pydantic import BaseModel
from typing import Optional


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Curated list of quotes
QUOTES = [
    {"text": "The only way to do great work is to love what you do.", "author": "Steve Jobs"},
    {"text": "In the middle of difficulty lies opportunity.", "author": "Albert Einstein"},
    {"text": "Life is what happens when you're busy making other plans.", "author": "John Lennon"},
    {"text": "The future belongs to those who believe in the beauty of their dreams.", "author": "Eleanor Roosevelt"},
    {"text": "It does not matter how slowly you go as long as you do not stop.", "author": "Confucius"},
    {"text": "Everything you can imagine is real.", "author": "Pablo Picasso"},
    {"text": "What we think, we become.", "author": "Buddha"},
    {"text": "The unexamined life is not worth living.", "author": "Socrates"},
    {"text": "Be the change that you wish to see in the world.", "author": "Mahatma Gandhi"},
    {"text": "Whether you think you can or you think you can't, you're right.", "author": "Henry Ford"},
    {"text": "The best revenge is massive success.", "author": "Frank Sinatra"},
    {"text": "Happiness is not something ready made. It comes from your own actions.", "author": "Dalai Lama"},
    {"text": "If you tell the truth, you don't have to remember anything.", "author": "Mark Twain"},
    {"text": "An unexamined life is not worth living.", "author": "Plato"},
    {"text": "Eighty percent of success is showing up.", "author": "Woody Allen"},
    {"text": "Your time is limited, so don't waste it living someone else's life.", "author": "Steve Jobs"},
    {"text": "The journey of a thousand miles begins with one step.", "author": "Lao Tzu"},
    {"text": "That which does not kill us makes us stronger.", "author": "Friedrich Nietzsche"},
    {"text": "The mind is everything. What you think you become.", "author": "Buddha"},
    {"text": "Try not to become a man of success, but rather try to become a man of value.", "author": "Albert Einstein"},
    {"text": "It is never too late to be what you might have been.", "author": "George Eliot"},
    {"text": "The best time to plant a tree was 20 years ago. The second best time is now.", "author": "Chinese Proverb"},
    {"text": "Wherever you go, go with all your heart.", "author": "Confucius"},
    {"text": "Don't count the days, make the days count.", "author": "Muhammad Ali"},
    {"text": "Simplicity is the ultimate sophistication.", "author": "Leonardo da Vinci"},
    {"text": "The greatest glory in living lies not in never falling, but in rising every time we fall.", "author": "Nelson Mandela"},
    {"text": "The way to get started is to quit talking and begin doing.", "author": "Walt Disney"},
    {"text": "If life were predictable it would cease to be life, and be without flavor.", "author": "Eleanor Roosevelt"},
    {"text": "Spread love everywhere you go. Let no one ever come to you without leaving happier.", "author": "Mother Teresa"},
    {"text": "When you reach the end of your rope, tie a knot in it and hang on.", "author": "Franklin D. Roosevelt"},
    {"text": "Always remember that you are absolutely unique. Just like everyone else.", "author": "Margaret Mead"},
    {"text": "The purpose of our lives is to be happy.", "author": "Dalai Lama"},
    {"text": "You only live once, but if you do it right, once is enough.", "author": "Mae West"},
    {"text": "Many of life's failures are people who did not realize how close they were to success when they gave up.", "author": "Thomas A. Edison"},
    {"text": "If you want to lift yourself up, lift up someone else.", "author": "Booker T. Washington"},
    {"text": "The best and most beautiful things in the world cannot be seen or even touched — they must be felt with the heart.", "author": "Helen Keller"},
    {"text": "It is during our darkest moments that we must focus to see the light.", "author": "Aristotle"},
    {"text": "Do not go where the path may lead, go instead where there is no path and leave a trail.", "author": "Ralph Waldo Emerson"},
    {"text": "You miss 100% of the shots you don't take.", "author": "Wayne Gretzky"},
    {"text": "Whether you believe you can do a thing or not, you are right.", "author": "Henry Ford"},
    {"text": "The only impossible journey is the one you never begin.", "author": "Tony Robbins"},
    {"text": "In three words I can sum up everything I've learned about life: it goes on.", "author": "Robert Frost"},
    {"text": "Success is not final, failure is not fatal: it is the courage to continue that counts.", "author": "Winston Churchill"},
    {"text": "The only limit to our realization of tomorrow will be our doubts of today.", "author": "Franklin D. Roosevelt"},
    {"text": "Strive not to be a success, but rather to be of value.", "author": "Albert Einstein"},
    {"text": "I have not failed. I've just found 10,000 ways that won't work.", "author": "Thomas A. Edison"},
    {"text": "The man who has confidence in himself gains the confidence of others.", "author": "Hasidic Proverb"},
    {"text": "It is better to fail in originality than to succeed in imitation.", "author": "Herman Melville"},
    {"text": "What you get by achieving your goals is not as important as what you become by achieving your goals.", "author": "Zig Ziglar"},
    {"text": "Believe you can and you're halfway there.", "author": "Theodore Roosevelt"},
    {"text": "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", "author": "Aristotle"},
    {"text": "However difficult life may seem, there is always something you can do and succeed at.", "author": "Stephen Hawking"},
    {"text": "Stay hungry. Stay foolish.", "author": "Steve Jobs"},
    {"text": "The biggest risk is not taking any risk.", "author": "Mark Zuckerberg"},
    {"text": "Don't let yesterday take up too much of today.", "author": "Will Rogers"},
    {"text": "Quality is not an act, it is a habit.", "author": "Aristotle"},
]

app = FastAPI()
api_router = APIRouter(prefix="/api")


class Quote(BaseModel):
    text: str
    author: str


@api_router.get("/")
async def root():
    return {"message": "Random Quote Generator API"}


@api_router.get("/quotes/random", response_model=Quote)
async def get_random_quote(exclude: Optional[str] = Query(default=None)):
    pool = QUOTES
    if exclude:
        filtered = [q for q in QUOTES if q["text"] != exclude]
        if filtered:
            pool = filtered
    return random.choice(pool)


@api_router.get("/quotes/count")
async def get_quotes_count():
    return {"count": len(QUOTES)}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()