
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Booking, Hostel, Room, User
from schemas import BookingCreate, BookingStatusUpdate
from security import get_current_user

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


# CUSTOMER: CREATE BOOKING
@router.post("/")
def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "customer":
        raise HTTPException(status_code=403, detail="Customer access required")

    hostel = db.query(Hostel).filter(
        Hostel.id == booking_data.hostel_id
    ).first()

    if not hostel:
        raise HTTPException(status_code=404, detail="Hostel not found")

    room = db.query(Room).filter(
        Room.id == booking_data.room_id,
        Room.hostel_id == hostel.id
    ).first()

    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    if room.available_beds <= 0:
        raise HTTPException(status_code=400, detail="No beds available")

    if booking_data.joining_date < __import__("datetime").date.today():
        raise HTTPException(status_code=400, detail="Invalid joining date")

    booking = Booking(
        customer_id=current_user.id,
        hostel_id=hostel.id,
        room_id=room.id,
        joining_date=booking_data.joining_date,
        advance_amount=2000,
        payment_status="Demo payment completed",
        booking_status="Pending owner confirmation"
    )

    db.add(booking)
    room.available_beds -= 1

    db.commit()
    db.refresh(booking)

    return {
        "message": "Booking created successfully",
        "booking": {
            "id": booking.id,
            "hostel_id": booking.hostel_id,
            "room_id": booking.room_id,
            "joining_date": str(booking.joining_date),
            "booking_status": booking.booking_status
        }
    }


# CUSTOMER: VIEW OWN BOOKINGS
@router.get("/my")
def my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "customer":
        raise HTTPException(status_code=403, detail="Customer access required")

    bookings = db.query(Booking).filter(
        Booking.customer_id == current_user.id
    ).order_by(Booking.created_at.desc()).all()

    return [
        {
            "id": booking.id,
            "customerId": booking.customer_id,
            "hostelId": booking.hostel_id,
            "hostelName": booking.hostel.name,
            "ownerId": booking.hostel.owner_id,
            "roomId": booking.room_id,
            "roomType": booking.room.sharing_type,
            "monthlyPrice": float(booking.room.monthly_price),
            "joiningDate": str(booking.joining_date),
            "advanceAmount": float(booking.advance_amount),
            "paymentStatus": booking.payment_status,
            "bookingStatus": booking.booking_status,
            "createdAt": str(booking.created_at)
        }
        for booking in bookings
    ]


# OWNER: VIEW BOOKINGS FOR OWN HOSTELS
@router.get("/owner")
def owner_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "owner":
        raise HTTPException(status_code=403, detail="Owner access required")

    bookings = (
        db.query(Booking)
        .join(Hostel, Booking.hostel_id == Hostel.id)
        .filter(Hostel.owner_id == current_user.id)
        .order_by(Booking.created_at.desc())
        .all()
    )

    return [
        {
            "id": booking.id,
            "customerId": booking.customer_id,
            "customerName": booking.customer.name,
            "customerEmail": booking.customer.email,
            "customerPhone": booking.customer.phone,
            "hostelId": booking.hostel_id,
            "hostelName": booking.hostel.name,
            "roomId": booking.room_id,
            "roomType": booking.room.sharing_type,
            "monthlyPrice": float(booking.room.monthly_price),
            "joiningDate": str(booking.joining_date),
            "advanceAmount": float(booking.advance_amount),
            "paymentStatus": booking.payment_status,
            "bookingStatus": booking.booking_status
        }
        for booking in bookings
    ]


# OWNER: APPROVE OR REJECT BOOKING
@router.put("/{booking_id}/status")
def update_booking_status(
    booking_id: int,
    status_data: BookingStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "owner":
        raise HTTPException(status_code=403, detail="Owner access required")

    booking = (
        db.query(Booking)
        .join(Hostel, Booking.hostel_id == Hostel.id)
        .filter(
            Booking.id == booking_id,
            Hostel.owner_id == current_user.id
        )
        .first()
    )

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.booking_status != "Pending owner confirmation":
        raise HTTPException(status_code=400, detail="Booking already processed")

    booking.booking_status = status_data.booking_status

    if status_data.booking_status == "Rejected":
        room = db.query(Room).filter(
            Room.id == booking.room_id
        ).first()

        if room:
            room.available_beds += 1

    db.commit()

    return {"message": f"Booking {status_data.booking_status.lower()} successfully"}


# CUSTOMER: CANCEL BOOKING
@router.put("/{booking_id}/cancel")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "customer":
        raise HTTPException(status_code=403, detail="Customer access required")

    booking = db.query(Booking).filter(
        Booking.id == booking_id,
        Booking.customer_id == current_user.id
    ).first()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.booking_status not in [
        "Pending owner confirmation",
        "Approved"
    ]:
        raise HTTPException(status_code=400, detail="Booking cannot be cancelled")

    booking.booking_status = "Cancelled"

    room = db.query(Room).filter(
        Room.id == booking.room_id
    ).first()

    if room:
        room.available_beds += 1

    db.commit()

    return {"message": "Booking cancelled successfully"}
