"""MIRCHI Streetwear - FastAPI backend."""
from fastapi import FastAPI, APIRouter, Request, HTTPException, Depends, Response
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
from pathlib import Path
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone, timedelta
import uuid

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
db_name = os.environ["DB_NAME"]
client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

from models import (
    User, SignupRequest, LoginRequest, AddressIn,
    Product, ProductCreate,
    CartItem, OrderCreate, Order, OrderStatusUpdate,
    Review, ReviewCreate,
    ChatRequest, ChatResponse,
    PaymentTransaction, CheckoutSessionInit, CheckoutStatusOut,
    AdminLogin, DashboardStats,
    InfluencerApplication, WholesaleApplication,
    Coupon, gen_id, now_utc,
)
from auth_utils import (
    hash_password, verify_password, create_jwt, decode_jwt,
    get_token_from_request, get_current_user, require_user, require_admin,
    fetch_emergent_session_data,
)

from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, CheckoutSessionRequest,
)
from emergentintegrations.llm.chat import LlmChat, UserMessage


app = FastAPI(title="MIRCHI Streetwear API")
api = APIRouter(prefix="/api")


def iso(dt: datetime) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat()


def normalize_user(doc: dict) -> dict:
    if not doc:
        return doc
    doc.pop("_id", None)
    doc.pop("password_hash", None)
    return doc


@api.get("/")
async def root():
    return {"app": "MIRCHI", "status": "running"}


# ==================== AUTH ====================
@api.post("/auth/signup")
async def signup(payload: SignupRequest):
    existing = await db.users.find_one({"email": payload.email.lower()}, {"_id": 0})
    if existing:
        raise HTTPException(400, "Email already registered")
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    doc = {
        "user_id": user_id,
        "email": payload.email.lower(),
        "name": payload.name,
        "password_hash": hash_password(payload.password),
        "auth_provider": "email",
        "role": "customer",
        "phone": None,
        "addresses": [],
        "wishlist": [],
        "loyalty_points": 0,
        "created_at": iso(now_utc()),
    }
    await db.users.insert_one(doc)
    token = create_jwt(user_id, payload.email.lower(), "customer")
    return {"token": token, "user": normalize_user({**doc})}


@api.post("/auth/login")
async def login(payload: LoginRequest):
    user = await db.users.find_one({"email": payload.email.lower()})
    if not user or not user.get("password_hash"):
        raise HTTPException(401, "Invalid credentials")
    if not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(401, "Invalid credentials")
    token = create_jwt(user["user_id"], user["email"], user.get("role", "customer"))
    return {"token": token, "user": normalize_user({**user})}


@api.post("/auth/google/session")
async def google_session(request: Request, response: Response):
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(400, "session_id required")
    data = await fetch_emergent_session_data(session_id)
    if not data:
        raise HTTPException(401, "Invalid session_id")
    email = (data.get("email") or "").lower()
    name = data.get("name", "")
    picture = data.get("picture")
    session_token = data.get("session_token")
    user = await db.users.find_one({"email": email})
    if not user:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user_doc = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "auth_provider": "google",
            "role": "customer",
            "addresses": [],
            "wishlist": [],
            "loyalty_points": 0,
            "created_at": iso(now_utc()),
        }
        await db.users.insert_one(user_doc)
        user = user_doc
    else:
        if picture and not user.get("picture"):
            await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"picture": picture}})
            user["picture"] = picture
    expires_at = now_utc() + timedelta(days=7)
    await db.user_sessions.insert_one({
        "user_id": user["user_id"],
        "session_token": session_token,
        "expires_at": iso(expires_at),
        "created_at": iso(now_utc()),
    })
    response.set_cookie(
        key="session_token",
        value=session_token,
        max_age=7 * 24 * 3600,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
    )
    return {"user": normalize_user({**user}), "session_token": session_token}


@api.get("/auth/me")
async def me(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(401, "Not authenticated")
    return normalize_user({**user})


@api.post("/auth/logout")
async def logout(request: Request, response: Response):
    token = get_token_from_request(request)
    if token:
        await db.user_sessions.delete_many({"session_token": token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


@api.post("/auth/admin/login")
async def admin_login(payload: AdminLogin):
    user = await db.users.find_one({"email": payload.email.lower()})
    if not user or user.get("role") != "admin":
        raise HTTPException(401, "Invalid admin credentials")
    if not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(401, "Invalid admin credentials")
    token = create_jwt(user["user_id"], user["email"], "admin")
    return {"token": token, "user": normalize_user({**user})}


# ==================== PRODUCTS ====================
@api.get("/products")
async def list_products(
    q: Optional[str] = None,
    category: Optional[str] = None,
    collection: Optional[str] = None,
    size: Optional[str] = None,
    color: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort: Optional[str] = "newest",
    limit: int = 60,
    skip: int = 0,
):
    query = {"is_active": True}
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"tags": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
        ]
    if category and category != "all":
        query["category"] = category
    if collection and collection != "all":
        query["collection"] = collection
    if size:
        query["sizes"] = size
    if color:
        query["colors"] = color
    if min_price is not None or max_price is not None:
        pr = {}
        if min_price is not None: pr["$gte"] = min_price
        if max_price is not None: pr["$lte"] = max_price
        query["price"] = pr
    sort_map = {
        "newest": [("created_at", -1)],
        "price_asc": [("price", 1)],
        "price_desc": [("price", -1)],
        "popular": [("sold_count", -1)],
        "rating": [("rating", -1)],
    }
    cursor = db.products.find(query, {"_id": 0}).sort(sort_map.get(sort, [("created_at", -1)])).skip(skip).limit(limit)
    items = await cursor.to_list(length=limit)
    total = await db.products.count_documents(query)
    return {"items": items, "total": total}


@api.get("/products/featured/sections")
async def featured_sections():
    new_drops = await db.products.find({"is_new": True, "is_active": True}, {"_id": 0}).limit(6).to_list(length=6)
    bestsellers = await db.products.find({"is_bestseller": True, "is_active": True}, {"_id": 0}).limit(6).to_list(length=6)
    limited = await db.products.find({"is_limited": True, "is_active": True}, {"_id": 0}).limit(6).to_list(length=6)
    anime = await db.products.find({"collection": "anime", "is_active": True}, {"_id": 0}).limit(4).to_list(length=4)
    return {"new_drops": new_drops, "bestsellers": bestsellers, "limited": limited, "anime": anime}


@api.get("/products/{slug}")
async def get_product(slug: str):
    product = await db.products.find_one({"slug": slug, "is_active": True}, {"_id": 0})
    if not product:
        raise HTTPException(404, "Product not found")
    related = await db.products.find(
        {"category": product["category"], "slug": {"$ne": slug}, "is_active": True},
        {"_id": 0}
    ).limit(4).to_list(length=4)
    reviews = await db.reviews.find({"product_id": product["product_id"]}, {"_id": 0}).sort("created_at", -1).limit(20).to_list(length=20)
    return {"product": product, "related": related, "reviews": reviews}


# ==================== REVIEWS ====================
@api.post("/reviews")
async def create_review(payload: ReviewCreate, request: Request):
    user = await get_current_user(request)
    name = user["name"] if user else "Anonymous"
    user_id = user["user_id"] if user else None
    doc = {
        "review_id": f"rev_{uuid.uuid4().hex[:10]}",
        "product_id": payload.product_id,
        "user_id": user_id,
        "user_name": name,
        "rating": payload.rating,
        "title": payload.title or "",
        "body": payload.body,
        "verified": user is not None,
        "created_at": iso(now_utc()),
    }
    await db.reviews.insert_one(doc)
    await db.products.update_one(
        {"product_id": payload.product_id},
        {"$inc": {"review_count": 1}}
    )
    doc.pop("_id", None)
    return doc


# ==================== COUPONS ====================
@api.post("/coupons/validate")
async def validate_coupon(body: dict):
    code = (body.get("code") or "").upper().strip()
    subtotal = float(body.get("subtotal", 0))
    coupon = await db.coupons.find_one({"code": code, "is_active": True}, {"_id": 0})
    if not coupon:
        raise HTTPException(404, "Invalid coupon")
    if subtotal < coupon.get("min_order", 0):
        raise HTTPException(400, f"Minimum order ₹{coupon['min_order']} required")
    if coupon.get("used_count", 0) >= coupon.get("max_uses", 99999):
        raise HTTPException(400, "Coupon limit reached")
    if coupon["discount_type"] == "percent":
        discount = round(subtotal * coupon["discount_value"] / 100, 2)
    else:
        discount = float(coupon["discount_value"])
    discount = min(discount, subtotal)
    return {"code": code, "discount": discount, "description": coupon.get("description", "")}


# ==================== WISHLIST ====================
@api.get("/wishlist")
async def get_wishlist(request: Request):
    user = await require_user(request)
    ids = user.get("wishlist", [])
    if not ids:
        return {"items": []}
    items = await db.products.find({"product_id": {"$in": ids}, "is_active": True}, {"_id": 0}).to_list(length=200)
    return {"items": items}


@api.post("/wishlist/toggle")
async def toggle_wishlist(body: dict, request: Request):
    user = await require_user(request)
    pid = body.get("product_id")
    if not pid:
        raise HTTPException(400, "product_id required")
    if pid in user.get("wishlist", []):
        await db.users.update_one({"user_id": user["user_id"]}, {"$pull": {"wishlist": pid}})
        return {"in_wishlist": False}
    await db.users.update_one({"user_id": user["user_id"]}, {"$addToSet": {"wishlist": pid}})
    return {"in_wishlist": True}


# ==================== ADDRESSES ====================
@api.post("/account/addresses")
async def add_address(payload: AddressIn, request: Request):
    user = await require_user(request)
    addr = payload.model_dump()
    addr["address_id"] = f"addr_{uuid.uuid4().hex[:10]}"
    if addr.get("is_default"):
        await db.users.update_one({"user_id": user["user_id"]},
                                  {"$set": {"addresses.$[].is_default": False}})
    await db.users.update_one({"user_id": user["user_id"]},
                              {"$push": {"addresses": addr}})
    fresh = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return {"addresses": fresh.get("addresses", [])}


@api.get("/account/addresses")
async def list_addresses(request: Request):
    user = await require_user(request)
    return {"addresses": user.get("addresses", [])}


# ==================== BUNDLES ====================
BUNDLE_RULES = [
    {"id": "tees-2", "title": "2-TEE BUNDLE", "category": "tees", "min_qty": 2, "discount_percent": 15, "tagline": "Stack 2 tees, save 15%"},
    {"id": "tees-3", "title": "3-TEE BUNDLE", "category": "tees", "min_qty": 3, "discount_percent": 25, "tagline": "Stack 3 tees, save 25%"},
    {"id": "hoodies-2", "title": "2-HOODIE BUNDLE", "category": "hoodies", "min_qty": 2, "discount_percent": 20, "tagline": "Layer up. 2 hoodies = 20% off"},
    {"id": "accessories-3", "title": "ACCESSORIES PACK", "category": "accessories", "min_qty": 3, "discount_percent": 30, "tagline": "3 accessories = 30% off"},
    {"id": "any-5", "title": "FULL FIT", "category": None, "min_qty": 5, "discount_percent": 12, "tagline": "5+ items = 12% off entire order"},
]


def _compute_bundle_discount(items):
    """Returns (discount_amount, applied_bundles)."""
    by_category = {}
    total_qty = 0
    for it in items:
        # Note: items don't have category in CartItem; we'll fetch from product cache
        total_qty += it.get("quantity", 0)
    # Build category mapping from cart items by joining products db (cached upstream is too heavy here);
    # frontend already sends slug — approximate via stored product_id lookup is async, so do it lightweight by tag match in name (avoid).
    # Cleaner: pass category in CartItem. For backwards compat we recompute via DB at order time.
    return 0.0, []


@api.get("/bundles")
async def list_bundles():
    return {"bundles": BUNDLE_RULES}


async def _compute_bundle_discount_async(items):
    """DB-aware: looks up each item's category, then matches BUNDLE_RULES."""
    if not items:
        return 0.0, []
    # Fetch categories for all product_ids
    pids = list({i["product_id"] for i in items})
    products = await db.products.find({"product_id": {"$in": pids}}, {"_id": 0, "product_id": 1, "category": 1}).to_list(length=200)
    cat_map = {p["product_id"]: p["category"] for p in products}
    # Aggregate qty by category
    by_cat = {}
    subtotal_by_cat = {}
    total_subtotal = 0.0
    total_qty = 0
    for it in items:
        cat = cat_map.get(it["product_id"], "other")
        qty = it["quantity"]
        line = it["price"] * qty
        by_cat[cat] = by_cat.get(cat, 0) + qty
        subtotal_by_cat[cat] = subtotal_by_cat.get(cat, 0) + line
        total_subtotal += line
        total_qty += qty

    # Best matching bundle per rule (apply highest-discount per category, plus any-5 stacked)
    applied = []
    discount = 0.0
    # Per-category: pick the rule with highest discount among satisfied
    for cat, qty in by_cat.items():
        best = None
        for rule in BUNDLE_RULES:
            if rule["category"] != cat:
                continue
            if qty < rule["min_qty"]:
                continue
            if best is None or rule["discount_percent"] > best["discount_percent"]:
                best = rule
        if best:
            d = round(subtotal_by_cat[cat] * best["discount_percent"] / 100.0, 2)
            applied.append({"id": best["id"], "title": best["title"], "discount": d, "category": cat})
            discount += d
    # Any-5 rule (applies on remaining net subtotal)
    any_rule = next((r for r in BUNDLE_RULES if r["category"] is None), None)
    if any_rule and total_qty >= any_rule["min_qty"]:
        net = max(0, total_subtotal - discount)
        d = round(net * any_rule["discount_percent"] / 100.0, 2)
        if d > 0:
            applied.append({"id": any_rule["id"], "title": any_rule["title"], "discount": d, "category": "any"})
            discount += d
    return round(discount, 2), applied


@api.post("/bundles/preview")
async def bundles_preview(body: dict):
    """Frontend calls this with current cart items to show savings preview."""
    items = body.get("items", [])
    if not items:
        return {"discount": 0.0, "applied": []}
    discount, applied = await _compute_bundle_discount_async(items)
    return {"discount": discount, "applied": applied}


# ==================== LOYALTY ====================
@api.get("/account/loyalty")
async def get_loyalty(request: Request):
    user = await require_user(request)
    history = await db.loyalty_history.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).limit(50).to_list(length=50)
    return {"points": user.get("loyalty_points", 0), "history": history}


# ==================== ORDERS ====================
def _calculate_totals(items, discount=0.0):
    subtotal = sum(i["price"] * i["quantity"] for i in items)
    shipping_fee = 0.0 if subtotal >= 1499 else 99.0
    tax = round(subtotal * 0.05, 2)
    total = round(subtotal - discount + shipping_fee + tax, 2)
    return subtotal, shipping_fee, tax, total


@api.post("/orders")
async def create_order(payload: OrderCreate, request: Request):
    user = await get_current_user(request)
    items = [i.model_dump() for i in payload.items]
    if not items:
        raise HTTPException(400, "No items in order")

    coupon_discount = 0.0
    coupon_code = None
    raw_subtotal = sum(i["price"] * i["quantity"] for i in items)
    if payload.coupon_code:
        cresp = await validate_coupon({"code": payload.coupon_code, "subtotal": raw_subtotal})
        coupon_discount = cresp["discount"]
        coupon_code = cresp["code"]

    # Bundle discount (auto)
    bundle_discount, bundles_applied = await _compute_bundle_discount_async(items)

    # Loyalty redeem (logged-in users only, max 50% of subtotal)
    loyalty_redeem = 0
    if user and payload.loyalty_redeem and payload.loyalty_redeem > 0:
        max_redeem = min(user.get("loyalty_points", 0), int(raw_subtotal * 0.5))
        loyalty_redeem = max(0, min(int(payload.loyalty_redeem), max_redeem))

    total_discount = round(coupon_discount + bundle_discount + loyalty_redeem, 2)

    subtotal, shipping_fee, tax, total = _calculate_totals(items, total_discount)
    order_id = f"MRC{uuid.uuid4().hex[:8].upper()}"
    addr = payload.shipping_address.model_dump()
    timeline = [{
        "status": "placed",
        "label": "Order Placed",
        "note": "We've received your order.",
        "timestamp": iso(now_utc()),
    }]
    doc = {
        "order_id": order_id,
        "user_id": user["user_id"] if user else None,
        "customer_email": user["email"] if user else f"{addr.get('phone','guest')}@guest.mirchi",
        "customer_name": addr["full_name"],
        "customer_phone": addr["phone"],
        "items": items,
        "subtotal": subtotal,
        "discount": total_discount,
        "coupon_discount": coupon_discount,
        "bundle_discount": bundle_discount,
        "loyalty_redeem": loyalty_redeem,
        "bundles_applied": bundles_applied,
        "shipping_fee": shipping_fee,
        "tax": tax,
        "total": total,
        "currency": "INR",
        "coupon_code": coupon_code,
        "payment_method": payload.payment_method,
        "payment_status": "pending",
        "payment_session_id": None,
        "fulfillment_status": "placed",
        "shipping_address": addr,
        "tracking_number": None,
        "courier": None,
        "timeline": timeline,
        "notes": payload.notes or "",
        "created_at": iso(now_utc()),
    }
    await db.orders.insert_one(doc)
    doc.pop("_id", None)

    # Deduct loyalty points immediately if redeemed
    if user and loyalty_redeem > 0:
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$inc": {"loyalty_points": -loyalty_redeem}}
        )
        await db.loyalty_history.insert_one({
            "user_id": user["user_id"],
            "type": "redeem",
            "amount": -loyalty_redeem,
            "order_id": order_id,
            "description": f"Redeemed {loyalty_redeem} pts on order {order_id}",
            "created_at": iso(now_utc()),
        })

    # Award points on COD immediately (paid status set later for Stripe via webhook)
    if user and payload.payment_method == "cod":
        earned = int(subtotal * 0.01)  # 1% earnback
        if earned > 0:
            await db.users.update_one(
                {"user_id": user["user_id"]},
                {"$inc": {"loyalty_points": earned}}
            )
            await db.loyalty_history.insert_one({
                "user_id": user["user_id"],
                "type": "earn",
                "amount": earned,
                "order_id": order_id,
                "description": f"Earned {earned} pts from order {order_id}",
                "created_at": iso(now_utc()),
            })

    if payload.payment_method == "stripe":
        api_key = os.environ.get("STRIPE_API_KEY")
        host = payload.origin_url.rstrip("/")
        webhook_url = f"{host}/api/webhook/stripe"
        stripe = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
        success_url = f"{host}/order-success?session_id={{CHECKOUT_SESSION_ID}}&order_id={order_id}"
        cancel_url = f"{host}/checkout?cancelled=1&order_id={order_id}"
        amount_inr = float(total)
        req = CheckoutSessionRequest(
            amount=amount_inr,
            currency="inr",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={"order_id": order_id, "user_email": doc["customer_email"]},
        )
        session = await stripe.create_checkout_session(req)
        await db.orders.update_one({"order_id": order_id},
                                   {"$set": {"payment_session_id": session.session_id}})
        await db.payment_transactions.insert_one({
            "txn_id": f"txn_{uuid.uuid4().hex[:12]}",
            "user_email": doc["customer_email"],
            "order_id": order_id,
            "session_id": session.session_id,
            "amount": amount_inr,
            "currency": "INR",
            "status": "initiated",
            "payment_status": "unpaid",
            "metadata": {"order_id": order_id, "user_id": user["user_id"] if user else None},
            "created_at": iso(now_utc()),
        })
        return {"order": doc, "checkout_url": session.url, "session_id": session.session_id}

    return {"order": doc, "checkout_url": None, "session_id": None}


@api.get("/orders/track/{order_id}")
async def track_order(order_id: str):
    order = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(404, "Order not found")
    return {
        "order_id": order["order_id"],
        "fulfillment_status": order["fulfillment_status"],
        "payment_status": order["payment_status"],
        "tracking_number": order.get("tracking_number"),
        "courier": order.get("courier"),
        "timeline": order.get("timeline", []),
        "items": order["items"],
        "shipping_address": {
            "city": order["shipping_address"].get("city"),
            "state": order["shipping_address"].get("state"),
            "pincode": order["shipping_address"].get("pincode"),
        },
        "total": order["total"],
        "created_at": order["created_at"],
    }


@api.get("/orders/{order_id}")
async def get_order(order_id: str, request: Request):
    order = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(404, "Order not found")
    return order


@api.get("/orders")
async def list_my_orders(request: Request):
    user = await require_user(request)
    orders = await db.orders.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).to_list(length=200)
    return {"orders": orders}


# ==================== PAYMENT (Stripe) ====================
@api.get("/checkout/status/{session_id}")
async def checkout_status(session_id: str, request: Request):
    api_key = os.environ.get("STRIPE_API_KEY")
    host = str(request.base_url)
    stripe = StripeCheckout(api_key=api_key, webhook_url=f"{host}api/webhook/stripe")
    txn = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    try:
        status = await stripe.get_checkout_status(session_id)
    except Exception as e:
        # Stripe SDK raised — fallback to cached txn so frontend polling never blows up
        logging.warning(f"Stripe status lookup failed for {session_id}: {e}")
        if txn:
            return {
                "status": txn.get("status", "unknown"),
                "payment_status": txn.get("payment_status", "unpaid"),
                "order_id": txn.get("order_id"),
                "amount": txn.get("amount", 0.0),
            }
        raise HTTPException(status_code=404, detail="Unknown checkout session")
    new_payment_status = status.payment_status
    new_status = status.status
    if txn:
        if new_payment_status == "paid" and txn.get("payment_status") != "paid":
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {"payment_status": "paid", "status": new_status}}
            )
            order_id = txn.get("order_id")
            if order_id:
                order = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
                if order and order.get("payment_status") != "paid":
                    await db.orders.update_one(
                        {"order_id": order_id, "payment_status": {"$ne": "paid"}},
                        {"$set": {"payment_status": "paid", "fulfillment_status": "confirmed"},
                         "$push": {"timeline": {
                             "status": "confirmed",
                             "label": "Payment Confirmed",
                             "note": "Payment received. Forwarding to print partner.",
                             "timestamp": iso(now_utc()),
                         }}}
                    )
                    # Award loyalty points (1% earnback) on Stripe paid orders
                    user_id = (txn.get("metadata") or {}).get("user_id")
                    if user_id and order:
                        earned = int(order.get("subtotal", 0) * 0.01)
                        if earned > 0:
                            await db.users.update_one({"user_id": user_id}, {"$inc": {"loyalty_points": earned}})
                            await db.loyalty_history.insert_one({
                                "user_id": user_id, "type": "earn", "amount": earned,
                                "order_id": order_id,
                                "description": f"Earned {earned} pts from order {order_id}",
                                "created_at": iso(now_utc()),
                            })
        else:
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {"payment_status": new_payment_status, "status": new_status}}
            )
    order_id = txn.get("order_id") if txn else None
    return {
        "status": new_status,
        "payment_status": new_payment_status,
        "order_id": order_id,
        "amount": (status.amount_total or 0) / 100.0,
    }


@api.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    api_key = os.environ.get("STRIPE_API_KEY")
    host = str(request.base_url)
    stripe = StripeCheckout(api_key=api_key, webhook_url=f"{host}api/webhook/stripe")
    sig = request.headers.get("Stripe-Signature", "")
    try:
        event = await stripe.handle_webhook(body, sig)
    except Exception as e:
        logging.exception("Stripe webhook error")
        return {"ok": False, "error": str(e)}
    if event.payment_status == "paid":
        await db.payment_transactions.update_one(
            {"session_id": event.session_id},
            {"$set": {"payment_status": "paid", "status": "complete"}}
        )
        order_id = (event.metadata or {}).get("order_id")
        if order_id:
            await db.orders.update_one(
                {"order_id": order_id, "payment_status": {"$ne": "paid"}},
                {"$set": {"payment_status": "paid", "fulfillment_status": "confirmed"},
                 "$push": {"timeline": {
                     "status": "confirmed",
                     "label": "Payment Confirmed",
                     "note": "Webhook: payment received.",
                     "timestamp": iso(now_utc()),
                 }}}
            )
    return {"ok": True}


# ==================== AI CHAT ====================
@api.post("/ai/chat")
async def ai_chat(payload: ChatRequest, request: Request):
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(500, "AI not configured")
    await db.chat_messages.insert_one({
        "session_id": payload.session_id,
        "role": "user",
        "content": payload.message,
        "created_at": iso(now_utc()),
    })
    system_msg = (
        "You are MIRCHI's AI Fashion Concierge — a sharp, witty, Gen-Z-savvy assistant for a premium Indian streetwear brand. "
        "You help with: product recommendations, size guidance, drop release info, order tracking questions, styling tips, brand identity. "
        "Be concise (max 3-4 short sentences). Use streetwear lingo sparingly. Always recommend specific MIRCHI products by name when relevant. "
        "Brand voice: bold, unapologetic, surgical precision."
    )
    chat = LlmChat(
        api_key=api_key,
        session_id=payload.session_id,
        system_message=system_msg,
    ).with_model("anthropic", "claude-sonnet-4-5-20250929")
    user_msg = UserMessage(text=payload.message)
    try:
        reply = await chat.send_message(user_msg)
    except Exception:
        logging.exception("AI chat error")
        reply = "Our AI concierge is taking a quick break. Please reach out via WhatsApp or try again in a moment."
    await db.chat_messages.insert_one({
        "session_id": payload.session_id,
        "role": "assistant",
        "content": str(reply),
        "created_at": iso(now_utc()),
    })
    return {"session_id": payload.session_id, "reply": str(reply)}


@api.get("/ai/chat/{session_id}/history")
async def chat_history(session_id: str):
    msgs = await db.chat_messages.find({"session_id": session_id}, {"_id": 0}).sort("created_at", 1).limit(50).to_list(length=50)
    return {"messages": msgs}


# ==================== AI SIZE RECOMMENDER ====================
@api.post("/ai/size-recommend")
async def ai_size_recommend(body: dict):
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(500, "AI not configured")
    height = body.get("height_cm")
    weight = body.get("weight_kg")
    fit_pref = body.get("fit_preference", "regular")  # tight | regular | oversized
    product_slug = body.get("product_slug")
    available_sizes = body.get("available_sizes", ["S", "M", "L", "XL", "XXL"])
    if not height or not weight:
        raise HTTPException(400, "height_cm and weight_kg required")
    product = await db.products.find_one({"slug": product_slug}, {"_id": 0}) if product_slug else None
    fit_info = product.get("fit", "Oversized") if product else "Oversized"

    sys_msg = (
        "You are a fashion sizing assistant for MIRCHI streetwear. Given height (cm), weight (kg), and fit preference, "
        "recommend ONE size from the available sizes list. Output ONLY a JSON object with keys: "
        '{"size": "M", "confidence": 0.85, "reasoning": "..."} . No other text. '
        "Note: MIRCHI fits run oversized by default. Adjust accordingly."
    )
    msg = (f"Product: {product['name'] if product else 'streetwear tee'}. "
           f"Default fit: {fit_info}. Available sizes: {', '.join(available_sizes)}. "
           f"Customer: {height}cm, {weight}kg, prefers '{fit_pref}' fit. "
           f"Recommend the best size as JSON.")

    chat = LlmChat(api_key=api_key, session_id=f"size_{uuid.uuid4().hex[:8]}", system_message=sys_msg).with_model("anthropic", "claude-sonnet-4-5-20250929")
    try:
        reply = await chat.send_message(UserMessage(text=msg))
        import json as _json
        # Try to parse JSON from reply
        text = str(reply).strip()
        # Strip markdown fences if any
        if text.startswith("```"):
            text = text.strip("`").replace("json\n", "", 1).strip()
        try:
            data = _json.loads(text)
        except Exception:
            # Fallback simple heuristic
            data = _heuristic_size(height, weight, fit_pref, available_sizes)
            data["reasoning"] = (data.get("reasoning") or "") + " (Heuristic fallback)"
    except Exception:
        data = _heuristic_size(height, weight, fit_pref, available_sizes)
    if data.get("size") not in available_sizes:
        data["size"] = available_sizes[len(available_sizes) // 2]
    return data


def _heuristic_size(height, weight, fit_pref, sizes):
    # Crude heuristic based on weight, then bump for oversized pref
    if weight < 55: idx = 0
    elif weight < 65: idx = 1
    elif weight < 75: idx = 2
    elif weight < 90: idx = 3
    else: idx = 4
    if fit_pref == "oversized": idx += 1
    if fit_pref == "tight": idx -= 1
    idx = max(0, min(len(sizes) - 1, idx))
    return {"size": sizes[idx], "confidence": 0.78, "reasoning": f"Based on {height}cm/{weight}kg with {fit_pref} preference."}


# ==================== NOTIFICATIONS (stubs) ====================
@api.post("/notifications/influencer-application")
async def influencer_app(payload: InfluencerApplication):
    body = payload.model_dump()
    body["created_at"] = iso(now_utc())
    body["status"] = "pending"
    await db.influencer_applications.insert_one(body)
    logging.info(f"INFLUENCER APP: {body.get('email')} | {body.get('instagram')}")
    return {"ok": True, "message": "Application received. We'll be in touch within 48 hours."}


@api.post("/notifications/wholesale-application")
async def wholesale_app(payload: WholesaleApplication):
    body = payload.model_dump()
    body["created_at"] = iso(now_utc())
    body["status"] = "pending"
    await db.wholesale_applications.insert_one(body)
    logging.info(f"WHOLESALE APP: {body.get('business_name')} | {body.get('email')}")
    return {"ok": True, "message": "Application received. Our wholesale team will respond within 48 hours."}


@api.post("/notifications/order/{order_id}")
async def notify_order(order_id: str, body: dict):
    """Stub notification dispatcher. In prod: hooks to SendGrid/Resend (email) and Twilio/Gupshup (WhatsApp)."""
    channel = body.get("channel", "email")  # email | whatsapp | sms
    message = body.get("message", "")
    order = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(404, "Order not found")
    log = {
        "order_id": order_id,
        "customer_email": order["customer_email"],
        "customer_phone": order["customer_phone"],
        "channel": channel,
        "message": message or f"MIRCHI: Your order {order_id} is now {order['fulfillment_status']}.",
        "status": "MOCKED_DELIVERED",
        "sent_at": iso(now_utc()),
    }
    await db.notification_logs.insert_one(log)
    return {"ok": True, "logged": True, "channel": channel}


# ==================== COURIER SYNC (Shiprocket / Delhivery mock) ====================
@api.post("/admin/orders/{order_id}/sync-courier")
async def admin_sync_courier(order_id: str, body: dict, request: Request):
    """Mocked courier integration. Replace with real Shiprocket/Delhivery API once keys are added."""
    await require_admin(request)
    order = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(404, "Order not found")
    courier = body.get("courier", "Shiprocket")
    # Simulated response
    awb = f"{courier[:2].upper()}{uuid.uuid4().hex[:10].upper()}"
    update = {
        "courier": courier,
        "tracking_number": awb,
        "fulfillment_status": "shipped",
    }
    await db.orders.update_one(
        {"order_id": order_id},
        {"$set": update, "$push": {"timeline": {
            "status": "shipped",
            "label": f"Shipped via {courier}",
            "note": f"AWB: {awb} (mocked — replace with live {courier} API)",
            "timestamp": iso(now_utc()),
        }}}
    )
    o = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
    return {"order": o, "awb": awb, "courier": courier, "mocked": True}


# ==================== ADMIN ====================
@api.get("/admin/dashboard")
async def admin_dashboard(request: Request):
    await require_admin(request)
    total_orders = await db.orders.count_documents({})
    pending_orders = await db.orders.count_documents({"fulfillment_status": {"$in": ["placed", "confirmed", "printing"]}})
    total_customers = await db.users.count_documents({"role": "customer"})
    total_products = await db.products.count_documents({"is_active": True})
    low_stock_count = await db.products.count_documents({"stock": {"$lt": 30}, "is_active": True})

    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    all_orders = await db.orders.find({}, {"_id": 0}).to_list(length=10000)

    today_revenue = 0.0
    today_orders = 0
    total_sales = 0.0
    revenue_by_day: Dict[str, float] = {}
    orders_by_status = {"placed": 0, "confirmed": 0, "printing": 0, "shipped": 0, "delivered": 0, "cancelled": 0, "out_for_delivery": 0, "returned": 0}
    for o in all_orders:
        if o.get("payment_status") == "paid" or o.get("payment_method") == "cod":
            total_sales += o.get("total", 0)
        try:
            created = datetime.fromisoformat(o["created_at"])
        except Exception:
            continue
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        if created >= today_start:
            today_orders += 1
            today_revenue += o.get("total", 0)
        if created >= datetime.now(timezone.utc) - timedelta(days=7):
            d = created.date().isoformat()
            revenue_by_day[d] = revenue_by_day.get(d, 0) + o.get("total", 0)
        st = o.get("fulfillment_status", "placed")
        orders_by_status[st] = orders_by_status.get(st, 0) + 1

    revenue_series = sorted([{"date": k, "revenue": round(v, 2)} for k, v in revenue_by_day.items()], key=lambda x: x["date"])
    top_products = await db.products.find({}, {"_id": 0}).sort("sold_count", -1).limit(5).to_list(length=5)
    recent = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).limit(8).to_list(length=8)

    return {
        "total_sales": round(total_sales, 2),
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "total_customers": total_customers,
        "total_products": total_products,
        "today_orders": today_orders,
        "today_revenue": round(today_revenue, 2),
        "low_stock_count": low_stock_count,
        "top_products": top_products,
        "revenue_by_day": revenue_series,
        "orders_by_status": orders_by_status,
        "recent_orders": recent,
    }


@api.get("/admin/products")
async def admin_list_products(request: Request, q: Optional[str] = None):
    await require_admin(request)
    query: Dict[str, Any] = {}
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"slug": {"$regex": q, "$options": "i"}},
        ]
    items = await db.products.find(query, {"_id": 0}).sort("created_at", -1).to_list(length=500)
    return {"items": items}


@api.post("/admin/products")
async def admin_create_product(payload: ProductCreate, request: Request):
    await require_admin(request)
    existing = await db.products.find_one({"slug": payload.slug}, {"_id": 0})
    if existing:
        raise HTTPException(400, "Slug already exists")
    doc = payload.model_dump()
    doc.update({
        "product_id": f"prod_{uuid.uuid4().hex[:10]}",
        "currency": "INR",
        "rating": 4.7,
        "review_count": 0,
        "sold_count": 0,
        "is_active": True,
        "care": "Machine wash cold. Tumble dry low.",
        "created_at": iso(now_utc()),
    })
    await db.products.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.put("/admin/products/{product_id}")
async def admin_update_product(product_id: str, body: dict, request: Request):
    await require_admin(request)
    body.pop("product_id", None)
    body.pop("_id", None)
    await db.products.update_one({"product_id": product_id}, {"$set": body})
    p = await db.products.find_one({"product_id": product_id}, {"_id": 0})
    return p


@api.delete("/admin/products/{product_id}")
async def admin_delete_product(product_id: str, request: Request):
    await require_admin(request)
    await db.products.update_one({"product_id": product_id}, {"$set": {"is_active": False}})
    return {"ok": True}


@api.get("/admin/orders")
async def admin_list_orders(request: Request, status: Optional[str] = None, q: Optional[str] = None):
    await require_admin(request)
    query: Dict[str, Any] = {}
    if status and status != "all":
        query["fulfillment_status"] = status
    if q:
        query["$or"] = [
            {"order_id": {"$regex": q, "$options": "i"}},
            {"customer_email": {"$regex": q, "$options": "i"}},
            {"customer_name": {"$regex": q, "$options": "i"}},
        ]
    items = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).limit(500).to_list(length=500)
    return {"items": items}


@api.put("/admin/orders/{order_id}/status")
async def admin_update_order_status(order_id: str, payload: OrderStatusUpdate, request: Request):
    await require_admin(request)
    label_map = {
        "placed": "Order Placed", "confirmed": "Payment Confirmed",
        "printing": "In Production", "shipped": "Shipped",
        "out_for_delivery": "Out for Delivery", "delivered": "Delivered",
        "cancelled": "Cancelled", "returned": "Returned",
    }
    update: Dict[str, Any] = {"fulfillment_status": payload.fulfillment_status}
    if payload.tracking_number:
        update["tracking_number"] = payload.tracking_number
    if payload.courier:
        update["courier"] = payload.courier
    timeline_entry = {
        "status": payload.fulfillment_status,
        "label": label_map.get(payload.fulfillment_status, payload.fulfillment_status.title()),
        "note": payload.note or "",
        "timestamp": iso(now_utc()),
    }
    await db.orders.update_one(
        {"order_id": order_id},
        {"$set": update, "$push": {"timeline": timeline_entry}}
    )
    o = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
    return o


@api.get("/admin/customers")
async def admin_list_customers(request: Request):
    await require_admin(request)
    users = await db.users.find({"role": "customer"}, {"_id": 0, "password_hash": 0}).sort("created_at", -1).to_list(length=500)
    for u in users:
        cnt = await db.orders.count_documents({"user_id": u["user_id"]})
        total = 0.0
        async for o in db.orders.find({"user_id": u["user_id"], "$or": [{"payment_status": "paid"}, {"payment_method": "cod"}]}, {"_id": 0, "total": 1}):
            total += o.get("total", 0)
        u["order_count"] = cnt
        u["lifetime_value"] = round(total, 2)
    return {"items": users}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


@app.on_event("startup")
async def startup():
    try:
        await db.users.create_index("email", unique=True)
        await db.users.create_index("user_id", unique=True)
        await db.products.create_index("slug", unique=True)
        await db.products.create_index("product_id", unique=True)
        await db.orders.create_index("order_id", unique=True)
        await db.user_sessions.create_index("session_token")
        await db.payment_transactions.create_index("session_id")
    except Exception as e:
        logger.warning(f"Index creation issue: {e}")
    logger.info("MIRCHI backend started.")
