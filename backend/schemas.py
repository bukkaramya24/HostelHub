
from pydantic import BaseModel, EmailStr, Field
from typing import Literal, Optional
from datetime import date, datetime


# CUSTOMER / OWNER REGISTRATION
class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8)
    role: Literal["customer", "owner"]


# LOGIN
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# USER RESPONSE
class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str

    class Config:
        from_attributes = True


# JWT TOKEN RESPONSE
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# PROFILE UPDATE
class ProfileUpdate(BaseModel):
    phone: Optional[str] = None
    occupation: Optional[str] = None
    organization: Optional[str] = None
    preferred_area: Optional[str] = None
    budget: Optional[str] = None
    room_preference: Optional[str] = None
    move_in_date: Optional[str] = None


# PROFILE RESPONSE
class ProfileResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    phone: Optional[str] = None
    occupation: Optional[str] = None
    organization: Optional[str] = None
    preferred_area: Optional[str] = None
    budget: Optional[str] = None
    room_preference: Optional[str] = None
    move_in_date: Optional[str] = None

    class Config:
        from_attributes = True


# CREATE BOOKING
class BookingCreate(BaseModel):
    hostel_id: int
    room_id: int
    joining_date: date
    advance_amount: float = Field(default=2000, gt=0)


# BOOKING STATUS UPDATE
class BookingStatusUpdate(BaseModel):
    booking_status: Literal[
        "Approved",
        "Rejected"
    ]


# BOOKING RESPONSE
class BookingResponse(BaseModel):
    id: int
    customer_id: int
    hostel_id: int
    room_id: int
    joining_date: date
    advance_amount: float
    payment_status: str
    booking_status: str
    created_at: datetime

    class Config:
        from_attributes = True
