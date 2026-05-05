from pydantic import BaseModel
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import mysql.connector
import random
import string

app = FastAPI()

# Allow React to talk to Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect to the Canteen Database
def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="Nirmal2006", # <--- CHANGE THIS!
        database="canteen_db"
    )

# --- DATA MODELS FOR LOGIN/SIGNUP ---
class UserSignup(BaseModel):
    username: str
    password: str
    phone_number: str

class UserLogin(BaseModel):
    username: str
    password: str

# --- ROUTE: SIGN UP ---
@app.post("/signup/")
def signup(user: UserSignup):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        # Check if user already exists
        cursor.execute("SELECT * FROM users WHERE username = %s", (user.username,))
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="Username already exists!")
            
        # Insert new user
        cursor.execute(
            "INSERT INTO users (username, password, phone_number) VALUES (%s, %s, %s)",
            (user.username, user.password, user.phone_number)
        )
        conn.commit()
        conn.close()
        return {"message": "User created successfully!"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- ROUTE: LOGIN ---
@app.post("/login/")
def login(user: UserLogin):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        # Check username and password
        cursor.execute(
            "SELECT * FROM users WHERE username = %s AND password = %s", 
            (user.username, user.password)
        )
        db_user = cursor.fetchone()
        conn.close()
        
        if db_user:
            return {"message": "Login successful", "username": db_user['username']}
        else:
            raise HTTPException(status_code=401, detail="Invalid credentials")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
# --- ROUTE 1: GET THE LIVE MENU ---
@app.get("/menu/")
def get_menu():
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        # Only show items that are actually in stock!
        cursor.execute("SELECT * FROM menu_items WHERE stock > 0")
        items = cursor.fetchall()
        conn.close()
        return {"menu": items}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Run the server with: uvicorn main:app --reload