from pydantic import BaseModel
from typing import Optional

class CameraBase(BaseModel):
    name: str
    location: Optional[str] = None
    url: str
    camera_type: str = "rtsp"
    is_active: bool = True

class CameraCreate(CameraBase):
    pass

class CameraUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    url: Optional[str] = None
    camera_type: Optional[str] = None
    is_active: Optional[bool] = None

class CameraResponse(CameraBase):
    id: int

    class Config:
        from_attributes = True
