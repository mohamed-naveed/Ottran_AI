from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class MissingPersonBase(BaseModel):
    name: str
    age: Optional[int] = None
    gender: Optional[str] = None
    contact_number: Optional[str] = None
    photo_url: str
    status: str = "MISSING"

class MissingPersonCreate(MissingPersonBase):
    embedding: Optional[List[float]] = None

class MissingPersonResponse(MissingPersonBase):
    id: int
    created_at: datetime
    has_embedding: bool = False

    class Config:
        from_attributes = True
