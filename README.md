M.I.N.D.Y. (Managing Information, Notes & Duties for You)

Project 4: Personal AI Assistant Report

Course: ET401

🚀 Executive Summary

M.I.N.D.Y. is an intelligent personal AI assistant designed to enhance productivity through natural language understanding. Unlike traditional to-do lists, M.I.N.D.Y. behaves like an agent: it understands context, automatically categorizes tasks, extracts deadlines from conversational text, and summarizes long-form documentation into concise insights.

👥 Team Members

Hardik Batra (BT22GCS169) - AI Model Integration & NLP

Ajay Kumar (BT22GCS057) - Frontend Architecture & UI/UX

Anuvrat Gautam (BT22GCS175) - Backend Logic & System Design

✨ Key Features

🧠 Natural Language Task Manager: Just type "Submit the report by Friday for Work," and M.I.N.D.Y. automatically extracts:

Task: Submit the report

Deadline: The exact date for next Friday

Category: Work (Color-coded)

📝 Intelligent Summarizer: Paste long emails, articles, or logs, and M.I.N.D.Y. generates a concise 3-bullet point summary using Generative AI.

💬 Chat Interface: A modern, conversational dashboard that keeps your active tasks visible in a sidebar while you interact with the AI.

💾 Persistent Memory: Uses a relational database to ensure tasks are never lost.

🛠️ Tech Stack

Component

Technology Used

Frontend

React.js (Vite), Tailwind CSS, Lucide React Icons

Backend

Python, FastAPI, Uvicorn

Artificial Intelligence

Google Gemini 1.5 Flash API (LLM)

Database

SQLite (SQL)

Integration

RESTful API, JSON

⚙️ Installation & Setup Guide

Prerequisites

Node.js & npm

Python 3.8+

Google Gemini API Key (Free tier)

Step 1: Backend Setup

Navigate to the project folder.

Install Python dependencies:

pip install fastapi uvicorn google-generativeai pydantic python-multipart


Open main.py and paste your API Key in the configuration section:

GEMINI_API_KEY = "YOUR_KEY_HERE"


Start the Backend Server:

uvicorn main:app --reload


Server will start at: https://www.google.com/search?q=http://127.0.0.1:8000

Step 2: Frontend Setup

Open a new terminal and navigate to the frontend folder:

cd frontend


Install dependencies:

npm install


Start the React Application:

npm run dev


App will start at: http://localhost:5173

📖 Usage Guide

To Add a Task: * Type a command in the chat bar: "Buy milk and eggs tomorrow morning."

Click the Send (Plane) icon.

Watch it appear in the "Active Tasks" sidebar automatically.

To Summarize Text:

Paste a long paragraph into the chat bar.

Click the Summarize (Document) icon.

M.I.N.D.Y. will reply with a bullet-point summary.

🔮 Future Scope

Integration with Google Calendar API.

Voice Input/Output capabilities.

Mobile Application (React Native).

Multi-language support.

Developed for Project 4 - ET401