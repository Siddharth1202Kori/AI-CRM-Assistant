from sqlalchemy import Column, Integer, String, Date, Text, ForeignKey, Enum, Time
from sqlalchemy.orm import relationship
from database import Base
import enum

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    
    # Unified HCP Fields
    hcp_name = Column(String, index=True, nullable=False)
    hcp_specialty = Column(String, nullable=True)
    hcp_email = Column(String, nullable=True)

    # Interaction Details
    type = Column(String, nullable=False) # Meeting, Call, Email
    date = Column(Date, nullable=False)
    time = Column(Time, nullable=True)
    topics = Column(Text, nullable=True)
    sentiment = Column(String, nullable=True)
    outcomes = Column(Text, nullable=True)
    
    # Specific Extraction Fields
    attendees = Column(Text, nullable=True)
    materials_provided = Column(Text, nullable=True)
    follow_up_questions = Column(Text, nullable=True)
    follow_up_actions = Column(Text, nullable=True)
