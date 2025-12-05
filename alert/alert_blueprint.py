import json
import os
from flask import Blueprint, request, jsonify
from flask_cors import CORS
import smtplib
import requests
import schedule
import time
import threading
from datetime import datetime
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

alert_bp = Blueprint("alert_bp", __name__)

# --- SAME CONFIG ---
SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
SMTP_EMAIL = "tabishnazir0101@gmail.com"
SMTP_PASSWORD = "qcqe wkyv bflz exlb"

FARMERS_DB = os.path.join(os.path.dirname(__file__), "farmers_data.json")

def load_farmers():
    if os.path.exists(FARMERS_DB):
        try:
            with open(FARMERS_DB, 'r') as f:
                return json.load(f)
        except:
            return []
    return []

def save_farmers():
    try:
        with open(FARMERS_DB, 'w') as f:
            json.dump(farmers, f, indent=4)
        print(f"Saved {len(farmers)} farmers")
    except Exception as e:
        print(f"Error saving farmers: {e}")

farmers = load_farmers()

def get_weather_data(city):
    try:
        geo_url = f"https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1"
        geo_data = requests.get(geo_url).json()

        if not geo_data.get("results"):
            return None

        lat = geo_data["results"][0]["latitude"]
        lon = geo_data["results"][0]["longitude"]
        city_name = geo_data["results"][0]["name"]

        weather_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current_weather=true&hourly=relative_humidity_2m"
        weather_data = requests.get(weather_url).json()

        current = weather_data["current_weather"]
        humidity = weather_data["hourly"]["relative_humidity_2m"][datetime.now().hour]

        weather_codes = {
            0: "clear sky", 1: "mainly clear", 2: "partly cloudy", 3: "overcast",
            45: "foggy", 48: "foggy", 51: "light drizzle", 53: "drizzle", 55: "heavy drizzle",
            61: "slight rain", 63: "rain", 65: "heavy rain"
        }

        return {
            "city": city_name,
            "temperature": current["temperature"],
            "description": weather_codes.get(current["weathercode"], "unknown"),
            "humidity": humidity,
            "wind_speed": current["windspeed"],
            "time": datetime.now().strftime("%Y-%m-%d %H:%M")
        }

    except:
        return None


def create_weather_message(w):
    if not w:
        return "Unable to fetch weather."

    return f"""
🌤 WEATHER ALERT 🌤

City: {w['city']}
Temperature: {w['temperature']}°C
Humidity: {w['humidity']}%
Condition: {w['description']}

Time: {w['time']}
"""


def send_email_alert(email, message):
    try:
        msg = MIMEMultipart()
        msg["From"] = SMTP_EMAIL
        msg["To"] = email
        msg["Subject"] = "🌤 Weather Alert"
        msg.attach(MIMEText(message, "plain"))

        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.send_message(msg)
        server.quit()

        return True
    except:
        return False


@alert_bp.route("/api/register", methods=["POST"])
def register_farmer():
    data = request.json
    farmer = {
        "name": data["name"],
        "email": data["email"],
        "city": data["city"],
        "registered_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    farmers.append(farmer)
    save_farmers()
    return jsonify({"message": "Farmer registered", "farmer": farmer})


@alert_bp.route("/api/send-instant-alert", methods=["POST"])
def send_instant_alert():
    data = request.json
    weather = get_weather_data(data["city"])
    msg = create_weather_message(weather)
    success = send_email_alert(data["email"], msg)
    return jsonify({"status": success, "weather": weather})


@alert_bp.route("/api/farmers")
def list_farmers():
    return jsonify(farmers)
