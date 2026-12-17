
import os
import re
import hmac
from datetime import datetime, timedelta, timezone

import jwt
from jwt.exceptions import InvalidTokenError

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from pwdlib import PasswordHash
from dotenv import load_dotenv

from database import Base, engine, get_db
from models import User
from schemas import (
    RegisterRequest,
    LoginRequest,
    UserResponse,
    TokenResponse
)

# Load environment variables
load_dotenv()

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
)

# Initialize FastAPI
app = FastAPI(title="Talentrix API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables
Base.metadata.create_all(bind=engine)

# Password hashing and authentication
password_hash = PasswordHash.recommended()
security = HTTPBearer()


# Generate JWT access token
def create_access_token(user):

    if not JWT_SECRET_KEY:
        raise HTTPException(
            status_code=500,
            detail="JWT secret key is not configured"
        )

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user.id),
        "role": user.role,
        "exp": expire
    }

    return jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )


# Verify JWT and get logged-in user
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    if not JWT_SECRET_KEY:
        raise HTTPException(
            status_code=500,
            detail="JWT secret key is not configured"
        )

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

    except InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    try:
        user = db.query(User).filter(
            User.id == int(user_id)
        ).first()
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    return user


# Home route
@app.get("/")
def home():
    return {"message": "Talentrix API is running"}


# User registration
@app.post("/auth/register", response_model=UserResponse)
def register(data: RegisterRequest, db: Session = Depends(get_db)):

    email = str(data.email).strip().lower()

    # Password validation
    if not re.search(r"[A-Z]", data.password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one uppercase letter"
        )

    if not re.search(r"[^A-Za-z0-9]", data.password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one special character"
        )

    # Validate HR and Interviewer access codes
    if data.role == "hr":
        expected_code = os.getenv("HR_ACCESS_CODE")

    elif data.role == "interviewer":
        expected_code = os.getenv("INTERVIEWER_ACCESS_CODE")

    else:
        expected_code = None

    if data.role in ["hr", "interviewer"]:

        if not expected_code:
            raise HTTPException(
                status_code=500,
                detail="Access code is not configured on the server"
            )

        if not data.access_code or not hmac.compare_digest(
            data.access_code,
            expected_code
        ):
            raise HTTPException(
                status_code=403,
                detail="Invalid access code"
            )

    # Check existing email
    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    # Hash password
    hashed_password = password_hash.hash(data.password)

    # Create user
    new_user = User(
        full_name=data.full_name.strip(),
        email=email,
        password_hash=hashed_password,
        role=data.role
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    return new_user


# User login
@app.post("/auth/login", response_model=TokenResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):

    email = str(data.email).strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not password_hash.verify(
        data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(user)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


# Get currently logged-in user (Protected route)
@app.get("/auth/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user
