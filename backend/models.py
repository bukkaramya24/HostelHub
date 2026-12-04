
from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    Date,
    DateTime,
    Numeric,
    Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)

    # Customer and owner profile fields
    phone = Column(String(20))
    occupation = Column(String(100))
    organization = Column(String(200))
    preferred_area = Column(String(150))
    budget = Column(String(50))
    room_preference = Column(String(50))
    move_in_date = Column(String(20))

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    hostels = relationship("Hostel", back_populates="owner")
    bookings = relationship("Booking", back_populates="customer")


class Hostel(Base):
    __tablename__ = "hostels"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    name = Column(String(200), nullable=False)
    hostel_type = Column(String(50), default="Boys")
    description = Column(Text)
    address = Column(String(500))
    area = Column(String(150))
    city = Column(String(100))
    contact = Column(String(20))

    image = Column(Text)
    images = Column(Text)
    amenities = Column(Text)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    owner = relationship("User", back_populates="hostels")

    rooms = relationship(
        "Room",
        back_populates="hostel",
        cascade="all, delete-orphan"
    )

    bookings = relationship("Booking", back_populates="hostel")


class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True)
    hostel_id = Column(Integer, ForeignKey("hostels.id"), nullable=False)

    sharing_type = Column(String(50), nullable=False)
    monthly_price = Column(Numeric(10, 2), nullable=False)
    total_beds = Column(Integer, default=0)
    available_beds = Column(Integer, default=0)
    images = Column(Text)

    hostel = relationship("Hostel", back_populates="rooms")
    bookings = relationship("Booking", back_populates="room")


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    hostel_id = Column(Integer, ForeignKey("hostels.id"), nullable=False)
    room_id = Column(Integer, ForeignKey("rooms.id"), nullable=False)

    joining_date = Column(Date, nullable=False)
    advance_amount = Column(Numeric(10, 2), default=2000)

    payment_status = Column(String(50), default="Pending")
    booking_status = Column(
        String(50),
        default="Pending owner confirmation"
    )

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    customer = relationship("User", back_populates="bookings")
    hostel = relationship("Hostel", back_populates="bookings")
    room = relationship("Room", back_populates="bookings")
