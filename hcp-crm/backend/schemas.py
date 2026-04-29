from pydantic import BaseModel
from typing import Optional, List
from datetime import date, time

class InteractionBase(BaseModel):
    hcp_name: str
    hcp_specialty: Optional[str] = None
    hcp_email: Optional[str] = None
    
    type: str
    date: date
    time: Optional[time] = None
    topics: Optional[str] = None
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    
    attendees: Optional[str] = None
    materials_provided: Optional[str] = None
    follow_up_questions: Optional[str] = None
    follow_up_actions: Optional[str] = None

class InteractionCreate(InteractionBase):
    pass

class InteractionOut(InteractionBase):
    id: int

    class Config:
        from_attributes = True

class LogChatRequest(BaseModel):
    message: str

class InteractionFormSubmit(BaseModel):
    id: Optional[int] = None
    hcp_name: str
    hcp_specialty: Optional[str] = None
    interaction_type: str
    date: str
    time: Optional[str] = None
    
    attendees: Optional[str] = None
    topics: Optional[str] = None
    sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    materials_provided: Optional[str] = None
    follow_up_questions: Optional[str] = None
    follow_up_actions: Optional[str] = None
