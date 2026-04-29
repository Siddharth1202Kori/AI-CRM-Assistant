from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

import models
import schemas
from database import engine, get_db

# Note: In production, use migrations. For quick prototyping:
# models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="HCP CRM API", description="Simplified Single-Table CRM System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "Welcome to the Unified HCP CRM API"}

@app.get("/api/hcps")
def get_hcps(db: Session = Depends(get_db)):
    """Extracts unique HCPs from the interactions table."""
    hcps = db.query(models.Interaction.hcp_name, models.Interaction.hcp_specialty).distinct().all()
    return [{"name": h.hcp_name, "specialty": h.hcp_specialty} for h in hcps]

@app.get("/api/interactions")
def get_interactions(db: Session = Depends(get_db)):
    """Returns all interactions from the single table."""
    interactions = db.query(models.Interaction).order_by(models.Interaction.date.desc()).all()
    result = []
    for interaction in interactions:
        result.append({
            "id": interaction.id,
            "hcp_name": interaction.hcp_name,
            "hcp_specialty": interaction.hcp_specialty,
            "type": interaction.type,
            "date": str(interaction.date) if interaction.date else None,
            "time": str(interaction.time)[:5] if interaction.time else None,
            "topics": interaction.topics,
            "sentiment": interaction.sentiment,
            "outcomes": interaction.outcomes,
            "attendees": interaction.attendees,
            "materials_provided": interaction.materials_provided,
            "follow_up_questions": interaction.follow_up_questions,
            "follow_up_actions": interaction.follow_up_actions,
        })
    return result

@app.get("/api/interactions/{interaction_id}")
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    interaction = db.query(models.Interaction).filter(models.Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    
    return {
        "id": interaction.id,
        "hcp_name": interaction.hcp_name,
        "hcp_specialty": interaction.hcp_specialty,
        "interaction_type": interaction.type,
        "date": str(interaction.date) if interaction.date else "",
        "time": str(interaction.time)[:5] if interaction.time else "",
        "topics": interaction.topics or "",
        "sentiment": interaction.sentiment or "Neutral",
        "outcomes": interaction.outcomes or "",
        "attendees": interaction.attendees or "",
        "materials_provided": interaction.materials_provided or "",
        "follow_up_questions": interaction.follow_up_questions or "",
        "follow_up_actions": interaction.follow_up_actions or "",
    }

@app.post("/api/interactions")
def save_interaction(form_data: schemas.InteractionFormSubmit, db: Session = Depends(get_db)):
    interaction = None
    if form_data.id:
        interaction = db.query(models.Interaction).filter(models.Interaction.id == form_data.id).first()
        
    parsed_date = datetime.now().date()
    if form_data.date:
        try:
            parsed_date = datetime.strptime(form_data.date, "%Y-%m-%d").date()
        except ValueError:
            pass
        
    parsed_time = None
    if form_data.time:
        try:
            parsed_time = datetime.strptime(form_data.time, "%H:%M").time()
        except ValueError:
            pass
            
    if interaction:
        # Update existing
        interaction.hcp_name = form_data.hcp_name
        interaction.hcp_specialty = form_data.hcp_specialty
        interaction.type = form_data.interaction_type
        interaction.date = parsed_date
        interaction.time = parsed_time
        interaction.topics = form_data.topics
        interaction.sentiment = form_data.sentiment
        interaction.outcomes = form_data.outcomes
        interaction.attendees = form_data.attendees
        interaction.materials_provided = form_data.materials_provided
        interaction.follow_up_questions = form_data.follow_up_questions
        interaction.follow_up_actions = form_data.follow_up_actions
    else:
        # Create new
        interaction = models.Interaction(
            hcp_name=form_data.hcp_name,
            hcp_specialty=form_data.hcp_specialty,
            type=form_data.interaction_type,
            date=parsed_date,
            time=parsed_time,
            topics=form_data.topics,
            sentiment=form_data.sentiment,
            outcomes=form_data.outcomes,
            attendees=form_data.attendees,
            materials_provided=form_data.materials_provided,
            follow_up_questions=form_data.follow_up_questions,
            follow_up_actions=form_data.follow_up_actions
        )
        db.add(interaction)
        
    db.commit()
    db.refresh(interaction)
    return {"status": "success", "interaction_id": interaction.id, "action": "updated" if form_data.id else "created"}

@app.post("/api/chat")
def chat_with_agent(request: schemas.LogChatRequest):
    import agent
    try:
        extracted_data = agent.process_chat_interaction(request.message)
        return {
            "status": "success", 
            "response": extracted_data["response"],
            "data": extracted_data["data"],
            "tool_calls": extracted_data.get("tool_calls", []),
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
