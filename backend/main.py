from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, Literal
from datetime import date, datetime
import os
from dotenv import load_dotenv
from bson import ObjectId
import re

load_dotenv()

app = FastAPI(title="HRMS Lite API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "hrms_lite")

client = AsyncIOMotorClient(MONGODB_URL)
db = client[DB_NAME]


# ── Models ─────────────────────────────────────────────────────────────────────

class EmployeeCreate(BaseModel):
    employee_id: str = Field(..., min_length=1, max_length=20)
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    department: str = Field(..., min_length=1, max_length=50)

    @field_validator("employee_id")
    @classmethod
    def validate_employee_id(cls, v):
        if not re.match(r'^[A-Za-z0-9_-]+$', v):
            raise ValueError("Employee ID must be alphanumeric (hyphens and underscores allowed)")
        return v.upper()


class Employee(EmployeeCreate):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True


class AttendanceCreate(BaseModel):
    employee_id: str
    date: str  # YYYY-MM-DD
    status: Literal["Present", "Absent"]

    @field_validator("date")
    @classmethod
    def validate_date(cls, v):
        try:
            datetime.strptime(v, "%Y-%m-%d")
        except ValueError:
            raise ValueError("Date must be in YYYY-MM-DD format")
        return v


class AttendanceRecord(AttendanceCreate):
    id: str
    employee_name: Optional[str] = None
    created_at: datetime


# ── Helpers ────────────────────────────────────────────────────────────────────

def serialize_employee(doc) -> dict:
    return {
        "id": str(doc["_id"]),
        "employee_id": doc["employee_id"],
        "full_name": doc["full_name"],
        "email": doc["email"],
        "department": doc["department"],
        "created_at": doc["created_at"].isoformat(),
    }


def serialize_attendance(doc) -> dict:
    return {
        "id": str(doc["_id"]),
        "employee_id": doc["employee_id"],
        "date": doc["date"],
        "status": doc["status"],
        "employee_name": doc.get("employee_name"),
        "created_at": doc["created_at"].isoformat(),
    }


# ── Health ─────────────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {"message": "HRMS Lite API", "status": "running", "version": "1.0.0"}


@app.get("/health")
async def health():
    try:
        await client.admin.command("ping")
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database connection error: {str(e)}")


# ── Employees ──────────────────────────────────────────────────────────────────

@app.post("/employees", status_code=status.HTTP_201_CREATED)
async def create_employee(payload: EmployeeCreate):
    # Check duplicate employee_id
    existing_id = await db.employees.find_one({"employee_id": payload.employee_id.upper()})
    if existing_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Employee with ID '{payload.employee_id}' already exists"
        )

    # Check duplicate email
    existing_email = await db.employees.find_one({"email": payload.email.lower()})
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Employee with email '{payload.email}' already exists"
        )

    doc = {
        "employee_id": payload.employee_id.upper(),
        "full_name": payload.full_name.strip(),
        "email": payload.email.lower(),
        "department": payload.department.strip(),
        "created_at": datetime.utcnow(),
    }
    result = await db.employees.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize_employee(doc)


@app.get("/employees")
async def list_employees():
    employees = []
    async for doc in db.employees.find().sort("created_at", -1):
        employees.append(serialize_employee(doc))
    return employees


@app.get("/employees/{employee_id}")
async def get_employee(employee_id: str):
    doc = await db.employees.find_one({"employee_id": employee_id.upper()})
    if not doc:
        raise HTTPException(status_code=404, detail=f"Employee '{employee_id}' not found")
    return serialize_employee(doc)


@app.delete("/employees/{employee_id}", status_code=status.HTTP_200_OK)
async def delete_employee(employee_id: str):
    doc = await db.employees.find_one({"employee_id": employee_id.upper()})
    if not doc:
        raise HTTPException(status_code=404, detail=f"Employee '{employee_id}' not found")

    await db.employees.delete_one({"employee_id": employee_id.upper()})
    await db.attendance.delete_many({"employee_id": employee_id.upper()})

    return {"message": f"Employee '{employee_id}' and their attendance records deleted successfully"}


# ── Attendance ─────────────────────────────────────────────────────────────────

@app.post("/attendance", status_code=status.HTTP_201_CREATED)
async def mark_attendance(payload: AttendanceCreate):
    emp_id = payload.employee_id.upper()

    # Validate employee exists
    employee = await db.employees.find_one({"employee_id": emp_id})
    if not employee:
        raise HTTPException(status_code=404, detail=f"Employee '{payload.employee_id}' not found")

    # Check duplicate (same employee + same date)
    existing = await db.attendance.find_one({"employee_id": emp_id, "date": payload.date})
    if existing:
        # Update instead of error
        await db.attendance.update_one(
            {"employee_id": emp_id, "date": payload.date},
            {"$set": {"status": payload.status}}
        )
        updated = await db.attendance.find_one({"employee_id": emp_id, "date": payload.date})
        updated["employee_name"] = employee["full_name"]
        return serialize_attendance(updated)

    doc = {
        "employee_id": emp_id,
        "date": payload.date,
        "status": payload.status,
        "employee_name": employee["full_name"],
        "created_at": datetime.utcnow(),
    }
    result = await db.attendance.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize_attendance(doc)


@app.get("/attendance")
async def list_attendance(employee_id: Optional[str] = None, date: Optional[str] = None):
    query = {}
    if employee_id:
        query["employee_id"] = employee_id.upper()
    if date:
        query["date"] = date

    records = []
    async for doc in db.attendance.find(query).sort("date", -1):
        records.append(serialize_attendance(doc))
    return records


@app.get("/attendance/summary")
async def attendance_summary():
    """Returns present day counts per employee"""
    pipeline = [
        {"$match": {"status": "Present"}},
        {"$group": {"_id": "$employee_id", "employee_name": {"$first": "$employee_name"}, "present_days": {"$sum": 1}}},
        {"$sort": {"present_days": -1}}
    ]
    summary = []
    async for doc in db.attendance.aggregate(pipeline):
        summary.append({
            "employee_id": doc["_id"],
            "employee_name": doc.get("employee_name", ""),
            "present_days": doc["present_days"]
        })
    return summary


@app.get("/dashboard/stats")
async def dashboard_stats():
    total_employees = await db.employees.count_documents({})
    total_attendance = await db.attendance.count_documents({})
    present_today = await db.attendance.count_documents({
        "date": date.today().isoformat(),
        "status": "Present"
    })
    absent_today = await db.attendance.count_documents({
        "date": date.today().isoformat(),
        "status": "Absent"
    })

    # Department breakdown
    dept_pipeline = [
        {"$group": {"_id": "$department", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    departments = []
    async for doc in db.employees.aggregate(dept_pipeline):
        departments.append({"department": doc["_id"], "count": doc["count"]})

    return {
        "total_employees": total_employees,
        "total_attendance_records": total_attendance,
        "present_today": present_today,
        "absent_today": absent_today,
        "departments": departments,
    }
