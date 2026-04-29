# AI-First CRM Architecture & Workflow

This document details the architecture and operational workflow of the HCP CRM application.

## 1. High-Level Architecture

The application follows a modern full-stack architecture with an AI-orchestration layer:

- **Frontend**: React (Vite) + Redux Toolkit + Vanilla CSS
- **Backend**: FastAPI (Python)
- **AI Engine**: LangGraph + LangChain + Groq (Llama-3.3-70B)
- **Database**: PostgreSQL (Neon Serverless)
- **ORM**: SQLAlchemy

---

## 2. Component Workflow

### A. Conversational UI (The "Brain")
1. **User Input**: The user types a message in the `ChatAssistant.jsx` (e.g., "Logged a call with Dr. Smith today about the new trial").
2. **Message Processing**: The message is sent to the `/api/chat` endpoint in `main.py`.
3. **LangGraph Agent**: 
   - The message enters a **LangGraph** state machine.
   - The LLM (Groq) analyzes the message and decides which **Tools** to call.
   - **Tools** (defined in `agent.py`):
     - `log_interaction`: Extracts data and saves to PostgreSQL.
     - `schedule_follow_up`: Updates the interaction with follow-up tasks.
     - `lookup_hcp`: Retrieves history for context.
   - **Looping**: If the agent decides to log *and* schedule a follow-up, LangGraph handles the sequential tool calls automatically.
4. **Structured Feedback**: The agent returns a natural language response PLUS a log of all "Tool Calls" it performed.

### B. Real-Time Form Population
1. **Data Extraction**: While the AI talks, the backend extracts the structured data (HCP Name, Date, Topics) from the tool arguments.
2. **Redux Dispatch**: The frontend receives this data and dispatches it to the `crmSlice` Redux state.
3. **Form Sync**: The `InteractionForm.jsx` automatically populates its fields based on the Redux state, allowing the user to review or manually edit what the AI just "learned."

### C. Data Persistence & Interaction Log
1. **PostgreSQL**: All entries are stored in a centralized database hosted on Neon.
2. **Interaction Log**: The `InteractionLog.jsx` component fetches the list of all entries from `/api/interactions`, providing a searchable, permanent record of all user activities.

---

## 3. Database Structure (Unified)

To ensure simplicity and "Hardened" data integrity, the system uses a **Unified Interaction Table**:

- **Identity**: `id`
- **HCP Metadata**: `hcp_name`, `hcp_specialty`, `hcp_email` (Stored directly to avoid complex joins)
- **Interaction Details**: `type`, `date`, `time`, `topics`, `sentiment`, `outcomes`
- **Action Items**: `follow_up_actions` (Stored as text/markdown for flexibility)

This architecture ensures that even if the AI extracts data in different formats, the "String-based" schema (VARCHAR) accepts the input without crashing, while the Redux layer keeps the UI perfectly in sync.
