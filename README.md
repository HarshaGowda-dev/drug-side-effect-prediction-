# MedAlert — AI-Powered Drug Side Effect Prediction & Alert System

## Overview

**MedAlert** is a full-stack healthcare intelligence platform designed to help users understand potential medication side effects, drug interactions, and safety concerns based on their personal health profile.

Using an AI-powered prediction engine, the application analyzes medication information alongside user-specific factors such as age, allergies, existing medical conditions, and current medications to generate personalized safety insights.

The system aims to improve medication awareness and encourage informed healthcare discussions by providing clear, structured reports and downloadable PDF summaries.

> **Disclaimer:** MedAlert is intended for educational and informational purposes only. It does not replace professional medical advice, diagnosis, or treatment.

## Key Features

### Secure User Authentication

* User registration and login
* JWT-based authentication
* Password hashing with bcrypt
* Protected API endpoints

### Personalized Health Profiles

Users can maintain a detailed medical profile including:

* Age and gender
* Weight information
* Known allergies
* Current medications
* Existing health conditions

### AI-Powered Medication Analysis

Analyze medications and receive:

* Potential side effects
* Severity classifications
* Estimated likelihood of occurrence
* Drug interaction warnings
* Safety recommendations
* Personalized risk assessments

### Smart Alert System

* Highlights high-risk side effects
* Flags potentially dangerous interactions
* Provides actionable safety recommendations

### Report Management

* Save analysis history
* Search reports by medication name
* Filter results by severity level
* View detailed report pages

### PDF Report Generation

Generate professionally formatted PDF reports containing:

* Medication details
* Risk assessments
* Side effect predictions
* Interaction warnings
* AI recommendations

### Responsive User Experience

* Modern React frontend
* Clean and intuitive interface
* Multi-step analysis workflow
* Color-coded severity indicators

# Technology Stack

## Backend

* Flask
* SQLAlchemy
* SQLite
* JWT Authentication
* bcrypt
* OpenAI API
* fpdf2

## Frontend

* React
* React Router v6
* Vite
* Context API
* Plain CSS Design System

# Project Structure

```text
drug-side-effect-system/
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── extensions.py
│   ├── models.py
│   ├── auth.py
│   ├── prediction.py
│   ├── pdf_generator.py
│   ├── init_db.py
│   ├── requirements.txt
│   ├── .env.example
│   └── routes/
│       ├── auth_routes.py
│       ├── profile_routes.py
│       └── reports_routes.py
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        ├── context/
        ├── components/
        └── pages/
```
# System Workflow

### Step 1 — Create an Account

Users register and securely authenticate using JWT-based login.

### Step 2 — Complete Health Profile

Users provide relevant medical information such as:

* Allergies
* Current medications
* Existing conditions
* Demographic details

### Step 3 — Analyze Medication

Enter medication details to begin AI-powered analysis.

### Step 4 — Generate Predictions

The system evaluates:

* Potential side effects
* Drug interactions
* Severity levels
* Personalized warnings

### Step 5 — Review & Download Reports

Users can:

* View detailed analysis results
* Access historical reports
* Download PDF summaries

# Installation Guide

## Prerequisites

Before running the project, ensure the following are installed:

* Python 3.10+
* Node.js 18+
* npm
* Git

An OpenAI API key is optional.

If no API key is provided, MedAlert automatically switches to a built-in demo prediction engine so the application remains fully functional.

# Backend Setup

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

### Create Virtual Environment

```bash
python -m venv venv
```

### Activate Virtual Environment

Windows:

```bash
venv\Scripts\activate
```

macOS/Linux:

```bash
source venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Configure Environment Variables

Windows:

```bash
copy .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Update the `.env` file with:

```env
SECRET_KEY=your_secret_key
OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-4o
JWT_EXPIRES_HOURS=24
FRONTEND_ORIGIN=http://localhost:5173
```

### Initialize Database

```bash
python init_db.py
```

### Run Backend Server

```bash
python app.py
```

Backend will start at:

```text
http://localhost:5000
```
# Frontend Setup

Open a second terminal:

```bash
cd frontend
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables (Optional)

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:5000/api
```

### Start Development Server

```bash
npm run dev
```

Frontend will be available at:

```text
http://localhost:5173
```
# Environment Variables

## Backend (.env)

| Variable          | Description                     |
| ----------------- | ------------------------------- |
| SECRET_KEY        | Secret key used for JWT signing |
| OPENAI_API_KEY    | OpenAI API key                  |
| OPENAI_MODEL      | AI model used for analysis      |
| JWT_EXPIRES_HOURS | Authentication token lifetime   |
| FRONTEND_ORIGIN   | Allowed frontend URL            |

## Frontend (.env)

| Variable     | Description          |
| ------------ | -------------------- |
| VITE_API_URL | Backend API endpoint |

# API Endpoints

## Authentication

| Method | Endpoint           | Description           |
| ------ | ------------------ | --------------------- |
| POST   | /api/auth/register | Register a new user   |
| POST   | /api/auth/login    | Authenticate user     |
| GET    | /api/auth/me       | Retrieve current user |

## Profile Management

| Method | Endpoint     |
| ------ | ------------ |
| GET    | /api/profile |
| PUT    | /api/profile |

## Reports

| Method | Endpoint             | Description                  |
| ------ | -------------------- | ---------------------------- |
| POST   | /api/reports/analyze | Generate medication analysis |
| GET    | /api/reports         | Retrieve report history      |
| GET    | /api/reports/:id     | View report details          |
| DELETE | /api/reports/:id     | Delete report                |
| GET    | /api/reports/:id/pdf | Download PDF report          |

# Security Features

* JWT-based authentication
* Password hashing with bcrypt
* Protected API routes
* CORS configuration
* Environment variable management
* User-specific report access control

# Demo Mode

MedAlert supports a built-in fallback mode.

If no OpenAI API key is configured:

* The application remains fully operational
* Deterministic sample predictions are generated
* Reports, PDFs, and workflows continue to function

This makes the project suitable for:

* Academic evaluation
* Demonstrations
* Offline development
* Portfolio presentations

# Future Enhancements

Potential improvements include:

* Email notifications for severe interactions
* Real-time medication alerts
* Drug database integration
* Multi-language support
* Advanced risk scoring models
* Healthcare provider dashboard
* Mobile application support
* Electronic Health Record (EHR) integration

# Disclaimer

MedAlert is an educational software project designed to demonstrate the use of artificial intelligence in healthcare-related applications.

The predictions and recommendations generated by the system should not be used as a substitute for professional medical advice, diagnosis, or treatment. Always consult qualified healthcare professionals regarding medication decisions.

## Author

Developed as a full-stack AI healthcare application using Flask, React, OpenAI, and modern web technologies.

