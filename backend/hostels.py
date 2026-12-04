
import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Hostel, Room, Booking, User
from security import get_current_user

router = APIRouter(prefix="/api/hostels", tags=["Hostels"])


def parse_json(value):
    if not value:
        return []

    try:
        return json.loads(value)
    except (TypeError, ValueError):
        return value


def hostel_response(hostel):
    rooms = [
    [
        room.sharing_type,
        float(room.monthly_price),
        room.available_beds or 0,
        parse_json(room.images),
        room.id
    ]
    for room in hostel.rooms
]

    available_beds = sum(room[2] for room in rooms)
    prices = [room[1] for room in rooms]

    return {
        "id": hostel.id,
        "ownerId": hostel.owner_id,
        "name": hostel.name,
        "type": hostel.hostel_type or "Boys",
        "description": hostel.description or "",
        "address": hostel.address or "",
        "area": hostel.area or "",
        "city": hostel.city or "",
        "contact": hostel.contact or "",
        "image": hostel.image or "",
        "images": parse_json(hostel.images),
        "amenities": parse_json(hostel.amenities),
        "rooms": rooms,
        "beds": available_beds,
        "price": min(prices) if prices else 0,
        "rating": None
    }


def save_rooms(db, hostel, rooms_data):
    existing_rooms = list(hostel.rooms)

    for index, room_data in enumerate(rooms_data):
        if len(room_data) < 3:
            raise HTTPException(
                status_code=400,
                detail="Each room needs sharing type, price and available beds."
            )

        sharing_type = str(room_data[0]).strip()
        price = float(room_data[1])
        available_beds = int(room_data[2])

        if not sharing_type or price < 0 or available_beds < 0:
            raise HTTPException(
                status_code=400,
                detail="Invalid room details."
            )

        if index < len(existing_rooms):
            room = existing_rooms[index]
        else:
            room = Room(hostel_id=hostel.id)
            db.add(room)

        room.sharing_type = sharing_type
        room.monthly_price = price
        room.available_beds = available_beds
        room.total_beds = available_beds
        room.images = json.dumps(
            room_data[3] if len(room_data) > 3 else []
        )

    for room in existing_rooms[len(rooms_data):]:
        booking = db.query(Booking).filter(
            Booking.room_id == room.id
        ).first()

        if booking:
            raise HTTPException(
                status_code=409,
                detail="A room with existing bookings cannot be removed."
            )

        db.delete(room)


# PUBLIC: GET ALL AVAILABLE HOSTELS
@router.get("/")
def get_hostels(db: Session = Depends(get_db)):
    hostels = db.query(Hostel).all()

    return [
        hostel_response(hostel)
        for hostel in hostels
        if sum(
            room.available_beds or 0
            for room in hostel.rooms
        ) > 0
    ]


# PUBLIC: GET ONE HOSTEL
@router.get("/{hostel_id}")
def get_hostel(hostel_id: int, db: Session = Depends(get_db)):
    hostel = db.query(Hostel).filter(
        Hostel.id == hostel_id
    ).first()

    if not hostel:
        raise HTTPException(
            status_code=404,
            detail="Hostel not found"
        )

    return hostel_response(hostel)


# OWNER: ADD HOSTEL
@router.post("/")
def add_hostel(
    hostel_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "owner":
        raise HTTPException(
            status_code=403,
            detail="Owner access required"
        )

    name = str(hostel_data.get("name", "")).strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Hostel name is required"
        )

    new_hostel = Hostel(
        owner_id=current_user.id,
        name=name,
        hostel_type=hostel_data.get("type", "Boys"),
        description=hostel_data.get("description", ""),
        address=hostel_data.get("address", ""),
        area=hostel_data.get("area", ""),
        city=hostel_data.get("city", ""),
        contact=hostel_data.get("contact", ""),
        image=hostel_data.get("image", ""),
        images=json.dumps(hostel_data.get("images", [])),
        amenities=json.dumps(hostel_data.get("amenities", []))
    )

    db.add(new_hostel)
    db.flush()

    save_rooms(
        db,
        new_hostel,
        hostel_data.get("rooms", [])
    )

    db.commit()
    db.refresh(new_hostel)

    return hostel_response(new_hostel)


# OWNER: UPDATE HOSTEL
@router.put("/{hostel_id}")
def update_hostel(
    hostel_id: int,
    hostel_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    hostel = db.query(Hostel).filter(
        Hostel.id == hostel_id,
        Hostel.owner_id == current_user.id
    ).first()

    if not hostel:
        raise HTTPException(
            status_code=404,
            detail="Hostel not found"
        )

    field_mapping = {
        "name": "name",
        "description": "description",
        "address": "address",
        "area": "area",
        "city": "city",
        "contact": "contact",
        "image": "image"
    }

    for request_field, model_field in field_mapping.items():
        if request_field in hostel_data:
            setattr(
                hostel,
                model_field,
                hostel_data[request_field]
            )

    if "type" in hostel_data:
        hostel.hostel_type = hostel_data["type"]

    if "images" in hostel_data:
        hostel.images = json.dumps(hostel_data["images"])

    if "amenities" in hostel_data:
        hostel.amenities = json.dumps(hostel_data["amenities"])

    if "rooms" in hostel_data:
        save_rooms(
            db,
            hostel,
            hostel_data["rooms"]
        )

    db.commit()
    db.refresh(hostel)

    return hostel_response(hostel)


# OWNER: DELETE HOSTEL
@router.delete("/{hostel_id}")
def delete_hostel(
    hostel_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    hostel = db.query(Hostel).filter(
        Hostel.id == hostel_id,
        Hostel.owner_id == current_user.id
    ).first()

    if not hostel:
        raise HTTPException(
            status_code=404,
            detail="Hostel not found"
        )

    existing_booking = db.query(Booking).filter(
        Booking.hostel_id == hostel_id
    ).first()

    if existing_booking:
        raise HTTPException(
            status_code=409,
            detail="This hostel has booking records and cannot be deleted."
        )

    db.delete(hostel)
    db.commit()

    return {
        "message": "Hostel deleted successfully"
    }
