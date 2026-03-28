from fastapi import APIRouter

from app.api.routes import auth, notifications, properties, requests, vendors, work_orders

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(properties.router)
api_router.include_router(requests.router)
api_router.include_router(work_orders.router)
api_router.include_router(vendors.router)
api_router.include_router(notifications.router)
