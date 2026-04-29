import os
from typing import TypedDict, Annotated, Optional
from langchain_core.messages import BaseMessage, HumanMessage, SystemMessage, ToolMessage, AIMessage
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from langchain_groq import ChatGroq
from langgraph.prebuilt import ToolNode
from langchain_core.tools import tool
from dotenv import load_dotenv
import models
from database import SessionLocal
from datetime import datetime, date

load_dotenv()

# ─── 1. Define State ─────────────────────────────────────────────────────────

class AgentState(TypedDict):
    messages: Annotated[list, add_messages]
    interaction_data: dict
    hcp_id: Optional[int]

# ─── 2. Define Tools ─────────────────────────────────────────────────────────

@tool
def log_interaction(hcp_name: str, interaction_type: str, topics: str, outcomes: str, sentiment: str, interaction_date: str = None, interaction_time: str = None, hcp_specialty: str = None, attendees: str = None, materials_provided: str = None, follow_up_questions: str = None) -> str:
    """Logs an HCP interaction to the database. 
    Extract all details from user's message. 
    interaction_type should be one of: Meeting, Call, Email.
    sentiment should be one of: Positive, Neutral, Negative.
    interaction_date should be YYYY-MM-DD format.
    interaction_time should be HH:MM format.
    attendees: names of people present.
    materials_provided: brochures, samples, or documents shared.
    follow_up_questions: specific questions asked by the HCP that need answers."""
    db = SessionLocal()
    try:
        parsed_date = datetime.now().date()
        if interaction_date:
            try:
                parsed_date = datetime.strptime(interaction_date, "%Y-%m-%d").date()
            except ValueError:
                pass
                
        parsed_time = None
        if interaction_time:
            try:
                parsed_time = datetime.strptime(interaction_time, "%H:%M").time()
            except ValueError:
                pass
        
        interaction = models.Interaction(
            hcp_name=hcp_name,
            hcp_specialty=hcp_specialty,
            type=interaction_type,
            date=parsed_date,
            time=parsed_time,
            topics=topics,
            sentiment=sentiment,
            outcomes=outcomes,
            attendees=attendees,
            materials_provided=materials_provided,
            follow_up_questions=follow_up_questions
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        return f"Successfully logged interaction ID {interaction.id} for HCP '{hcp_name}'. Type: {interaction_type}, Date: {parsed_date}, Topics: {topics}, Sentiment: {sentiment}."
    except Exception as e:
        db.rollback()
        return f"Error logging interaction: {str(e)}"
    finally:
        db.close()

@tool
def edit_interaction(interaction_id: str, field: str, new_value: str) -> str:
    """Edits a specific field of an existing logged interaction. 
    Valid fields: 'topics', 'outcomes', 'sentiment', 'type', 'follow_up_actions', 'attendees'.
    For 'type' use: Meeting, Call, or Email.
    For 'sentiment' use: Positive, Neutral, or Negative.
    interaction_id should be a number."""
    db = SessionLocal()
    try:
        int_id = int(interaction_id)
        interaction = db.query(models.Interaction).filter(models.Interaction.id == int_id).first()
        if not interaction:
            return f"Interaction ID {interaction_id} not found."
        
        valid_fields = ['topics', 'outcomes', 'sentiment', 'type', 'follow_up_actions', 'attendees', 'summary']
        if field not in valid_fields:
            return f"Field '{field}' is invalid. Valid fields: {', '.join(valid_fields)}"
        
        old_value = getattr(interaction, field, None)
        setattr(interaction, field, new_value)
        db.commit()
        return f"Successfully updated '{field}' from '{old_value}' to '{new_value}' for interaction {interaction_id}."
    except Exception as e:
        db.rollback()
        return f"Error editing interaction: {str(e)}"
    finally:
        db.close()

@tool
def schedule_follow_up(interaction_id: str, task: str, due_date: str) -> str:
    """Creates a follow-up task linked to an interaction. interaction_id should be a number. due_date should be YYYY-MM-DD."""
    db = SessionLocal()
    try:
        int_id = int(interaction_id)
        interaction = db.query(models.Interaction).filter(models.Interaction.id == int_id).first()
        if not interaction:
            return f"Interaction ID {interaction_id} not found."
        
        new_follow_up = f"- [{due_date}] {task}"
        if interaction.follow_up_actions:
            interaction.follow_up_actions += f"\n{new_follow_up}"
        else:
            interaction.follow_up_actions = new_follow_up
            
        db.commit()
        return f"Successfully scheduled follow-up: '{task}' due on {due_date} for interaction {interaction_id}."
    except Exception as e:
        db.rollback()
        return f"Error scheduling follow-up: {str(e)}"
    finally:
        db.close()

@tool
def analyze_sentiment(text: str) -> str:
    """Classifies HCP sentiment as Positive, Neutral, or Negative from the given text."""
    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0)
    response = llm.invoke([
        SystemMessage(content="Classify the sentiment of the following text as Positive, Neutral, or Negative. Respond with exactly one word."),
        HumanMessage(content=text)
    ])
    return response.content

@tool
def lookup_hcp(name: str) -> str:
    """Searches the database for all interactions with a specific HCP by name and returns history."""
    db = SessionLocal()
    try:
        interactions = db.query(models.Interaction).filter(
            models.Interaction.hcp_name.ilike(f"%{name}%")
        ).order_by(models.Interaction.date.desc()).limit(10).all()
            
        if not interactions:
            return f"No interactions found for HCP '{name}'."
            
        history = ""
        hcp_info = f"HCP: {interactions[0].hcp_name} (Specialty: {interactions[0].hcp_specialty or 'N/A'})\n"
        for inter in interactions:
            history += f"- [ID:{inter.id}] [{inter.date}] {inter.type}: {inter.topics} (Sentiment: {inter.sentiment})\n"
            
        return f"{hcp_info}Recent Interactions:\n{history}"
    finally:
        db.close()

@tool
def suggest_next_actions(interaction_id: str) -> str:
    """AI-generated suggestions for next best actions based on an interaction's history. interaction_id should be a number."""
    db = SessionLocal()
    try:
        int_id = int(interaction_id)
        current_interaction = db.query(models.Interaction).filter(models.Interaction.id == int_id).first()
        if not current_interaction:
            return f"Interaction with ID {interaction_id} not found."
            
        # Look for past interactions with the same HCP name
        interactions = db.query(models.Interaction).filter(
            models.Interaction.hcp_name == current_interaction.hcp_name
        ).order_by(models.Interaction.date.desc()).limit(5).all()
        
        history_text = "\n".join([
            f"- {i.date} ({i.type}): Topics: {i.topics}, Outcomes: {i.outcomes}, Sentiment: {i.sentiment}" 
            for i in interactions
        ])
        
        llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0.5)
        prompt = f"Based on this interaction history with HCP '{current_interaction.hcp_name}', suggest 2-3 specific next actions for the sales rep:\n{history_text}"
        response = llm.invoke([HumanMessage(content=prompt)])
        return response.content
    finally:
        db.close()

tools = [log_interaction, edit_interaction, schedule_follow_up, analyze_sentiment, lookup_hcp, suggest_next_actions]

# ─── 3. Build the LangGraph ──────────────────────────────────────────────────

llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0)
llm_with_tools = llm.bind_tools(tools)

system_prompt = SystemMessage(content=(
    "You are an AI assistant for a life sciences CRM. "
    "You help field reps manage their HCP (Healthcare Professional) interactions. "
    "You can lookup HCPs, log new interactions, edit existing ones, schedule follow-ups, analyze sentiment, and suggest next actions. "
    "Use your tools to accomplish the user's request. When logging interactions, extract ALL details from the user's message: "
    "HCP name, interaction type (Meeting/Call/Email), date, time, topics discussed, sentiment (Positive/Neutral/Negative), and outcomes. "
    "If the user doesn't specify a date, use today's date. If sentiment is unclear, infer it from the tone of the message. "
    "Always confirm what you've done after using a tool."
))

def agent_node(state: AgentState):
    messages = [system_prompt] + state["messages"]
    response = llm_with_tools.invoke(messages)
    return {"messages": [response]}

def should_continue(state: AgentState):
    last = state["messages"][-1]
    if hasattr(last, "tool_calls") and last.tool_calls:
        return "tools"
    return END

graph = StateGraph(AgentState)
graph.add_node("agent", agent_node)
graph.add_node("tools", ToolNode(tools))

graph.set_entry_point("agent")
graph.add_conditional_edges("agent", should_continue)
graph.add_edge("tools", "agent")

app = graph.compile()

# ─── 4. Process Chat Interaction ─────────────────────────────────────────────

def process_chat_interaction(message: str) -> dict:
    """Runs the LangGraph agent and returns the response + extracted form data + tool call log."""
    state = {"messages": [HumanMessage(content=message)], "interaction_data": {}, "hcp_id": None}
    result = app.invoke(state)
    
    # Get the final AI response
    final_message = result["messages"][-1].content
    
    # Scan all messages for tool calls to: (a) populate form, (b) build tool call log
    form_data = {}
    tool_calls_log = []
    
    for msg in result["messages"]:
        # Capture tool calls from AI messages
        if hasattr(msg, "tool_calls") and msg.tool_calls:
            for tc in msg.tool_calls:
                tool_name = tc["name"]
                args = tc["args"]
                
                # Log every tool call
                tool_calls_log.append({
                    "tool": tool_name,
                    "args": args,
                })
                
                # Extract form data from log_interaction calls
                if tool_name == "log_interaction":
                    form_data["hcp_name"] = args.get("hcp_name", "")
                    form_data["interaction_type"] = args.get("interaction_type", "Meeting")
                    form_data["date"] = args.get("interaction_date", "")
                    form_data["time"] = args.get("interaction_time", "")
                    form_data["topics"] = args.get("topics", "")
                    form_data["sentiment"] = args.get("sentiment", "Neutral")
                    form_data["outcomes"] = args.get("outcomes", "")
                    form_data["attendees"] = args.get("attendees", "")
                    form_data["materials_provided"] = args.get("materials_provided", "")
                    form_data["follow_up_questions"] = args.get("follow_up_questions", "")
                    
                elif tool_name == "schedule_follow_up":
                    existing = form_data.get("follow_up_actions", "")
                    new_task = f"- [{args.get('due_date', '')}] {args.get('task', '')}"
                    form_data["follow_up_actions"] = (existing + "\n" + new_task).strip() if existing else new_task
                    
                elif tool_name == "edit_interaction":
                    # Map the edited field back into form data
                    field = args.get("field", "")
                    new_value = args.get("new_value", "")
                    if field == "type":
                        form_data["interaction_type"] = new_value
                    elif field in ("topics", "outcomes", "sentiment", "follow_up_actions", "attendees", "materials_provided", "follow_up_questions"):
                        form_data[field] = new_value
        
        # Capture tool results
        if isinstance(msg, ToolMessage):
            # Add tool result to the last tool call log entry
            if tool_calls_log:
                tool_calls_log[-1]["result"] = msg.content
                    
    return {
        "response": final_message, 
        "data": form_data,
        "tool_calls": tool_calls_log,
    }
