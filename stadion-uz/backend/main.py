"""NamArena venue moderation API. Set ADMIN_PASSWORD and TOKEN_SECRET before serving."""
import hashlib
import hmac
import json
import logging
import os
import secrets
import sqlite3
import smtplib
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta
from contextlib import contextmanager
from email.message import EmailMessage
from pathlib import Path
from zoneinfo import ZoneInfo

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field, field_validator

DB_PATH = Path(os.environ.get('NAMARENA_DB', Path(__file__).parent / 'namarena.sqlite3'))
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', '')
TOKEN_SECRET = os.environ.get('TOKEN_SECRET', '')
GOOGLE_WEB_CLIENT_ID = os.environ.get('GOOGLE_WEB_CLIENT_ID', '')
SUPPORT_EMAIL = os.environ.get('SUPPORT_EMAIL', 'sobitovmuhammadqodir001@gmail.com')
logger = logging.getLogger('namarena.support')
_support_last_request: dict[str, float] = {}
if not ADMIN_PASSWORD or not TOKEN_SECRET or len(TOKEN_SECRET) < 32:
    raise RuntimeError('Set ADMIN_PASSWORD and a random TOKEN_SECRET (at least 32 chars).')

app = FastAPI(title='NamArena API', docs_url=None, redoc_url=None)
origins = [x.strip() for x in os.environ.get('CORS_ORIGINS', '').split(',') if x.strip()]
if origins:
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=['GET', 'POST'], allow_headers=['Authorization', 'Content-Type'])


@contextmanager
def db():
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


DB_PATH.parent.mkdir(parents=True, exist_ok=True)
with db() as conn:
    conn.execute('''CREATE TABLE IF NOT EXISTS venues (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, district TEXT NOT NULL,
      address TEXT NOT NULL, latitude REAL NOT NULL, longitude REAL NOT NULL,
      players TEXT NOT NULL, surface TEXT NOT NULL, price INTEGER NOT NULL,
      phone TEXT NOT NULL, features TEXT NOT NULL, description TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),
      created_at INTEGER NOT NULL)''')
    conn.execute('CREATE INDEX IF NOT EXISTS venues_status_idx ON venues(status,created_at)')
    conn.execute('''CREATE TABLE IF NOT EXISTS booking_requests (
      id TEXT PRIMARY KEY, secret_hash TEXT NOT NULL, venue_id TEXT NOT NULL,
      date TEXT NOT NULL, slot TEXT NOT NULL, phone TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),
      created_at INTEGER NOT NULL,
      FOREIGN KEY(venue_id) REFERENCES venues(id))''')
    conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS one_approved_booking ON booking_requests(venue_id,date,slot) WHERE status='approved'")
    conn.execute('CREATE INDEX IF NOT EXISTS booking_status_idx ON booking_requests(status,created_at)')
    conn.execute('''CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, email TEXT NOT NULL, name TEXT NOT NULL,
      picture TEXT NOT NULL, updated_at INTEGER NOT NULL)''')
    conn.execute('''CREATE TABLE IF NOT EXISTS user_sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id))''')
    conn.execute('''CREATE TABLE IF NOT EXISTS support_requests (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
      category TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL,
      created_at INTEGER NOT NULL)''')
    conn.execute('CREATE INDEX IF NOT EXISTS support_created_idx ON support_requests(created_at)')


class Submission(BaseModel):
    name: str = Field(min_length=3, max_length=100)
    district: str = Field(min_length=2, max_length=100)
    address: str = Field(min_length=5, max_length=200)
    latitude: float = Field(ge=40.2, le=41.6)
    longitude: float = Field(ge=70.5, le=72.5)
    players: str = Field(min_length=1, max_length=30)
    surface: str = Field(max_length=100)
    price: int = Field(gt=0, le=100_000_000)
    phone: str = Field(min_length=9, max_length=30)
    features: list[str] = Field(default_factory=list, max_length=15)
    description: str = Field(max_length=1000)

    @field_validator('phone')
    @classmethod
    def check_phone(cls, value: str) -> str:
        if sum(c.isdigit() for c in value) < 9:
            raise ValueError('Phone number is invalid')
        return value


class Login(BaseModel):
    password: str


class GoogleLogin(BaseModel):
    id_token: str = Field(min_length=100, max_length=10000)


class SupportRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=254)
    category: str = Field(min_length=2, max_length=80)
    subject: str = Field(min_length=4, max_length=120)
    message: str = Field(min_length=10, max_length=2500)
    consent: bool
    website: str = Field(default='', max_length=200)  # Honeypot; real users never fill this.

    @field_validator('email')
    @classmethod
    def valid_email(cls, value: str) -> str:
        value = value.strip()
        if value.count('@') != 1 or '.' not in value.split('@')[1] or any(c.isspace() for c in value):
            raise ValueError('Invalid email')
        return value


def notify_telegram(ticket_id: str, item: SupportRequest) -> bool:
    token, chat_id = os.environ.get('TELEGRAM_BOT_TOKEN', ''), os.environ.get('TELEGRAM_CHAT_ID', '')
    if not token or not chat_id:
        return False
    message = (f'NamArena · yangi murojaat #{ticket_id}\n'
               f'Ism: {item.name}\nEmail: {item.email}\n'
               f'Mavzu: {item.category} — {item.subject}\n\n{item.message}')
    try:
        payload = urllib.parse.urlencode({'chat_id': chat_id, 'text': message}).encode()
        with urllib.request.urlopen(urllib.request.Request(
            f'https://api.telegram.org/bot{token}/sendMessage', payload), timeout=8) as response:
            return json.load(response).get('ok') is True
    except Exception:
        logger.warning('Telegram notification failed for %s', ticket_id)
        return False


def notify_email(ticket_id: str, item: SupportRequest) -> bool:
    host = os.environ.get('SUPPORT_SMTP_HOST', '')
    sender = os.environ.get('SUPPORT_SMTP_FROM', '')
    if not host or not sender:
        return False
    message = EmailMessage()
    message['From'], message['To'] = sender, SUPPORT_EMAIL
    message['Subject'] = f'NamArena murojaat #{ticket_id}: {item.subject}'
    message['Reply-To'] = item.email
    message.set_content(f'Ism: {item.name}\nEmail: {item.email}\nMavzu: {item.category}\n\n{item.message}')
    try:
        port = int(os.environ.get('SUPPORT_SMTP_PORT', '465'))
        user, password = os.environ.get('SUPPORT_SMTP_USER', ''), os.environ.get('SUPPORT_SMTP_PASSWORD', '')
        if port == 465:
            connection = smtplib.SMTP_SSL(host, port, timeout=8)
        else:
            connection = smtplib.SMTP(host, port, timeout=8)
        with connection as smtp:
            if port != 465:
                smtp.starttls()
            if user and password:
                smtp.login(user, password)
            smtp.send_message(message)
        return True
    except Exception:
        logger.warning('Email notification failed for %s', ticket_id)
        return False


def require_user(authorization: str = Header(default='')):
    if not authorization.startswith('Bearer '):
        raise HTTPException(401, 'Sign in required')
    token_hash = hashlib.sha256(authorization[7:].encode()).hexdigest()
    with db() as conn:
        row = conn.execute('''SELECT u.id,u.email,u.name,u.picture FROM user_sessions s
            JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?''',
            (token_hash, int(time.time()))).fetchone()
    if not row:
        raise HTTPException(401, 'Session expired')
    return dict(row)


class BookingRequest(BaseModel):
    venue_id: str = Field(min_length=1, max_length=100)
    date: str = Field(pattern=r'^\d{4}-\d{2}-\d{2}$')
    slot: str = Field(pattern=r'^(08|10|12|16|18|20):00$')
    phone: str = Field(min_length=9, max_length=30)

    @field_validator('phone')
    @classmethod
    def booking_phone(cls, value: str) -> str:
        if sum(c.isdigit() for c in value) < 9:
            raise ValueError('Phone number is invalid')
        return value


def serialize(row: sqlite3.Row) -> dict:
    result = dict(row)
    result['features'] = json.loads(result['features'])
    result['demo'] = False
    result.pop('created_at', None)
    result.pop('status', None)
    return result


def require_admin(authorization: str = Header(default='')):
    if not authorization.startswith('Bearer '):
        raise HTTPException(401, 'Admin login required')
    token = authorization[7:]
    try:
        expiry, signature = token.split('.', 1)
        expected = hmac.new(TOKEN_SECRET.encode(), expiry.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected) or int(expiry) < time.time():
            raise ValueError('Expired')
    except (ValueError, OverflowError):
        raise HTTPException(401, 'Invalid admin session')


def booking_public(row: sqlite3.Row) -> dict:
    return {key: row[key] for key in ('id', 'venue_id', 'date', 'slot', 'status')}


@app.get('/health')
def health():
    return {'ok': True}


@app.get('/support', response_class=HTMLResponse)
def support_page():
    page = (Path(__file__).parent.parent / 'web' / 'support.html').read_text(encoding='utf-8')
    return HTMLResponse(page.replace('<!--API-CONFIG-->',
        '<script>window.NAMARENA_API_URL = window.location.origin;</script>'))


@app.post('/support-requests', status_code=201)
def create_support_request(item: SupportRequest, request: Request):
    if not item.consent:
        raise HTTPException(422, 'Privacy consent required')
    if item.website:
        raise HTTPException(422, 'Invalid request')
    # Small per-process cooldown. A production reverse proxy should also enforce rate limits.
    source = request.client.host if request.client else 'unknown'
    now = time.monotonic()
    if now - _support_last_request.get(source, 0) < 20:
        raise HTTPException(429, 'Please wait before submitting another request')
    _support_last_request[source] = now
    ticket_id = secrets.token_hex(6).upper()
    with db() as conn:
        conn.execute('''INSERT INTO support_requests(id,name,email,category,subject,message,created_at)
          VALUES (?,?,?,?,?,?,?)''', (ticket_id, item.name.strip(), item.email,
          item.category.strip(), item.subject.strip(), item.message.strip(), int(time.time())))
        # Retain messages for at most 180 days; deletion runs on each new submission.
        conn.execute('DELETE FROM support_requests WHERE created_at < ?', (int(time.time()) - 180 * 86400,))
    telegram = notify_telegram(ticket_id, item)
    email = notify_email(ticket_id, item)
    return {'id': ticket_id, 'status': 'received', 'notifications': {'telegram': telegram, 'email': email}}


@app.get('/admin/support-requests', dependencies=[Depends(require_admin)])
def admin_support_requests():
    with db() as conn:
        return [dict(row) for row in conn.execute('''SELECT id,name,email,category,subject,message,created_at
          FROM support_requests ORDER BY created_at DESC LIMIT 200''')]


@app.post('/auth/google')
def google_login(item: GoogleLogin):
    if not GOOGLE_WEB_CLIENT_ID:
        raise HTTPException(503, 'Google sign-in is not configured')
    try:
        from google.auth.transport import requests as google_requests
        from google.oauth2 import id_token
        claims = id_token.verify_oauth2_token(item.id_token, google_requests.Request(), GOOGLE_WEB_CLIENT_ID)
    except Exception as exc:
        # Authentication failures must never reveal tokens or library details.
        raise HTTPException(401, 'Invalid Google ID token') from exc
    if not claims.get('sub') or not claims.get('email_verified'):
        raise HTTPException(401, 'Unverified Google account')
    user = {'id': claims['sub'], 'email': claims.get('email', ''),
            'name': claims.get('name', '')[:150], 'picture': claims.get('picture', '')[:1000]}
    token = secrets.token_urlsafe(32)
    with db() as conn:
        conn.execute('''INSERT INTO users(id,email,name,picture,updated_at) VALUES (?,?,?,?,?)
          ON CONFLICT(id) DO UPDATE SET email=excluded.email,name=excluded.name,
          picture=excluded.picture,updated_at=excluded.updated_at''',
          (user['id'], user['email'], user['name'], user['picture'], int(time.time())))
        conn.execute('INSERT INTO user_sessions(token_hash,user_id,expires_at) VALUES (?,?,?)',
                     (hashlib.sha256(token.encode()).hexdigest(), user['id'], int(time.time()) + 30 * 86400))
    return {'token': token, 'user': user}


@app.get('/me')
def me(user: dict = Depends(require_user)):
    return user


@app.post('/auth/logout')
def logout(authorization: str = Header(default=''), user: dict = Depends(require_user)):
    with db() as conn:
        conn.execute('DELETE FROM user_sessions WHERE token_hash=? AND user_id=?',
                     (hashlib.sha256(authorization[7:].encode()).hexdigest(), user['id']))
    return {'ok': True}


@app.get('/venues')
def list_venues():
    with db() as conn:
        return [serialize(row) for row in conn.execute("SELECT * FROM venues WHERE status='approved' ORDER BY created_at DESC")]


@app.post('/venues', status_code=201)
def submit_venue(item: Submission):
    venue_id = secrets.token_hex(12)
    with db() as conn:
        conn.execute('''INSERT INTO venues
          (id,name,district,address,latitude,longitude,players,surface,price,phone,features,description,status,created_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)''',
          (venue_id, item.name, item.district, item.address, item.latitude, item.longitude,
           item.players, item.surface, item.price, item.phone, json.dumps(item.features),
           item.description, 'pending', int(time.time())))
    return {'id': venue_id, 'status': 'pending'}


@app.post('/booking-requests', status_code=201)
def create_booking_request(item: BookingRequest):
    try:
        date = datetime.strptime(item.date, '%Y-%m-%d').date()
    except ValueError:
        raise HTTPException(422, 'Invalid date')
    today = datetime.now(ZoneInfo('Asia/Tashkent')).date()
    if not today <= date <= today + timedelta(days=30):
        raise HTTPException(422, 'Select a date within 30 days')
    booking_id, secret = secrets.token_hex(12), secrets.token_urlsafe(32)
    with db() as conn:
        if not conn.execute("SELECT 1 FROM venues WHERE id=? AND status='approved'", (item.venue_id,)).fetchone():
            raise HTTPException(404, 'Venue not available')
        if conn.execute("SELECT 1 FROM booking_requests WHERE venue_id=? AND date=? AND slot=? AND status='approved'",
                        (item.venue_id, item.date, item.slot)).fetchone():
            raise HTTPException(409, 'This time is booked')
        conn.execute('''INSERT INTO booking_requests(id,secret_hash,venue_id,date,slot,phone,status,created_at)
          VALUES (?,?,?,?,?,?,?,?)''',
          (booking_id, hashlib.sha256(secret.encode()).hexdigest(), item.venue_id,
           item.date, item.slot, item.phone, 'pending', int(time.time())))
    return {'id': booking_id, 'secret': secret, 'status': 'pending'}


@app.get('/booking-requests/{booking_id}')
def booking_status(booking_id: str, x_booking_secret: str = Header(default='')):
    with db() as conn:
        row = conn.execute('SELECT * FROM booking_requests WHERE id=?', (booking_id,)).fetchone()
    if not row or not hmac.compare_digest(hashlib.sha256(x_booking_secret.encode()).hexdigest(), row['secret_hash']):
        raise HTTPException(404, 'Booking request not found')
    return booking_public(row)


@app.post('/admin/login')
def login(item: Login):
    if not hmac.compare_digest(item.password, ADMIN_PASSWORD):
        raise HTTPException(401, 'Wrong password')
    expiry = str(int(time.time()) + 3600)
    signature = hmac.new(TOKEN_SECRET.encode(), expiry.encode(), hashlib.sha256).hexdigest()
    return {'token': f'{expiry}.{signature}'}


@app.get('/admin/submissions', dependencies=[Depends(require_admin)])
def pending_submissions():
    with db() as conn:
        return [serialize(row) for row in conn.execute("SELECT * FROM venues WHERE status='pending' ORDER BY created_at DESC")]


@app.get('/admin/booking-requests', dependencies=[Depends(require_admin)])
def admin_booking_requests():
    with db() as conn:
        return [{**booking_public(row), 'phone': row['phone'], 'venue_name': row['venue_name']}
                for row in conn.execute('''SELECT b.*,v.name AS venue_name FROM booking_requests b
                  JOIN venues v ON v.id=b.venue_id WHERE b.status='pending' ORDER BY b.created_at DESC''')]


@app.post('/admin/booking-requests/{booking_id}/{action}', dependencies=[Depends(require_admin)])
def moderate_booking(booking_id: str, action: str):
    if action not in ('approve', 'reject'):
        raise HTTPException(400, 'Unknown action')
    with db() as conn:
        try:
            cur = conn.execute('UPDATE booking_requests SET status=? WHERE id=? AND status=?',
                               ('approved' if action == 'approve' else 'rejected', booking_id, 'pending'))
        except sqlite3.IntegrityError:
            raise HTTPException(409, 'This time already has an approved booking')
        if cur.rowcount != 1:
            raise HTTPException(404, 'Pending booking not found')
    return {'ok': True}


@app.post('/admin/submissions/{venue_id}/{action}', dependencies=[Depends(require_admin)])
def moderate(venue_id: str, action: str):
    if action not in ('approve', 'reject'):
        raise HTTPException(400, 'Unknown action')
    with db() as conn:
        cur = conn.execute('UPDATE venues SET status=? WHERE id=? AND status=?',
                           ('approved' if action == 'approve' else 'rejected', venue_id, 'pending'))
        if cur.rowcount != 1:
            raise HTTPException(404, 'Pending submission not found')
    return {'ok': True}
