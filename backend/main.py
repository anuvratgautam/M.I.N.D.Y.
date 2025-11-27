import sqlite3
import datetime
import os
from typing import List, Optional
from dotenv import load_dotenv

# FastAPI & Pydantic
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# LangChain Imports
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate

# --- CONFIGURATION ---
load_dotenv()
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

if not GOOGLE_API_KEY:
    print("❌ ERROR: GOOGLE_API_KEY is missing. Check your .env file.")

# Initialize LangChain Chat Model
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash", 
    temperature=0.7,
    api_key=GOOGLE_API_KEY,
    max_retries=2
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_NAME = "agentmind.db"

# --- DATABASE INIT ---
def init_db():
    conn = sqlite3.connect(DB_NAME)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL,
            category TEXT,
            deadline TEXT,
            is_completed BOOLEAN DEFAULT 0
        )
    ''')
    conn.commit()
    conn.close()

init_db()

# --- PYDANTIC MODELS ---

class AgentResponse(BaseModel):
    is_task: bool = Field(description="TRUE if it is a To-Do/Reminder. FALSE if it is Chat OR a Summary request.")
    content: str = Field(description="The core actionable task. If is_task is False, leave empty.")
    category: str = Field(description="One of: Work, Personal, Health, Finance, Education, General.")
    deadline: str = Field(description="The calculated deadline in YYYY-MM-DD format. If no date is mentioned, use today's date.")
    reply: str = Field(description="The response to the user. If they asked for a summary, put the summary here.")

class TaskInput(BaseModel):
    natural_text: str

class TaskItem(BaseModel):
    id: int
    content: str
    category: Optional[str] = "General"
    deadline: Optional[str] = "No Deadline"
    is_completed: bool

# --- LANGCHAIN AGENT LOGIC ---

def process_unified_agent(user_text: str):
    today = datetime.date.today()
    day_name = today.strftime("%A")

    system_prompt = f"""
    You are M.I.N.D.Y. (Managing Information, Notes & Duties for You).
    Current Context: Today is {today} ({day_name}).
    
    YOUR MISSION: CLASSIFY INTENT AND ACT.

    --- SCENARIO 1: TASK / REMINDER (is_task = True) ---
    Trigger: User wants to do/buy/call/remember/submit something.
    Action: 
    1. Set is_task = True.
    2. Extract 'content', 'category', and 'deadline'.
    3. 'reply': Confirm the action.

    --- SCENARIO 2: SUMMARIZATION (is_task = False) ---
    Trigger: User says "Summarize this", "TLDR", or pastes a long block of text.
    Action:
    1. Set is_task = False.
    2. In 'reply': Create a concise 3-bullet point summary of the input text. Start with "📝 Here is the summary:".

    --- SCENARIO 3: CHAT (is_task = False) ---
    Trigger: Greetings, questions, jokes, or casual conversation.
    Action:
    1. Set is_task = False.
    2. In 'reply': Respond naturally and wittily.

    STRICT RULE: If unsure, default to Chat.
    """

    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "{input}")
    ])

    structured_llm = llm.with_structured_output(AgentResponse)
    chain = prompt | structured_llm

    try:
        result = chain.invoke({"input": user_text})
        return result
    except Exception as e:
        print(f"❌ LangChain Error: {e}")
        return AgentResponse(
            is_task=False,
            content="",
            category="General",
            deadline=str(today),
            reply=f"My circuits are crossed. Error: {str(e)[:50]}..." 
        )

# --- API ROUTES ---

@app.get("/")
def read_root():
    return {"status": "M.I.N.D.Y. is Online"}

@app.get("/tasks", response_model=List[TaskItem])
def get_tasks():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    
    # --- AUTO-DELETE LOGIC ---
    # Delete tasks where deadline is strictly less than today
    # We ignore "No Deadline" or NULLs to be safe
    today_str = datetime.date.today().strftime("%Y-%m-%d")
    c.execute("DELETE FROM tasks WHERE deadline < ? AND deadline IS NOT NULL AND deadline != 'No Deadline'", (today_str,))
    conn.commit() # Commit the deletion
    
    # Fetch remaining tasks sorted by date (soonest first)
    c.execute("SELECT * FROM tasks ORDER BY deadline ASC")
    rows = c.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@app.post("/tasks/process")
def process_request(input: TaskInput):
    # The agent now handles Tasks, Chat, AND Summaries in one go
    agent_data = process_unified_agent(input.natural_text)
    
    if agent_data.is_task:
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        c.execute(
            "INSERT INTO tasks (content, category, deadline) VALUES (?, ?, ?)",
            (agent_data.content, agent_data.category, agent_data.deadline)
        )
        conn.commit()
        conn.close()
    
    return {
        "message": "Processed",
        "details": agent_data.model_dump()
    }

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    conn = sqlite3.connect(DB_NAME)
    c = conn.cursor()
    c.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()
    return {"message": "Deleted"}