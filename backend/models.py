"""Pydantic models for MIRCHI streetwear platform."""
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import uuid


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def gen_id(prefix: str = "") -> str:
    return f"{prefix}{uuid.uuid4().hex[:16]}"


# ---------- USER ----------
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str = Field(default_factory=lambda: f"user_{uuid.uuid4().hex[:12]}")
    email: str
    name: str
    picture: Optional[str] = None
    auth_provider: str = "email"  # email | google
    role: str = "customer"  # customer | admin | wholesale
    phone: Optional[str] = None
    addresses: List[Dict[str, Any]] = []
    wishlist: List[str] = []
    loyalty_points: int = 0
    created_at: datetime = Field(default_factory=now_utc)


class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    name: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AddressIn(BaseModel):
    full_name: str
    phone: str
    line1: str
    line2: Optional[str] = ""
    city: str
    state: str
    pincode: str
    country: str = "India"
    is_default: bool = False


# ---------- PRODUCT ----------
class ProductVariant(BaseModel):
    size: str
    stock: int = 50


class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    product_id: str = Field(default_factory=lambda: f"prod_{uuid.uuid4().hex[:10]}")
    slug: str
    name: str
    tagline: str = ""
    description: str
    price: float
    compare_at_price: Optional[float] = None
    currency: str = "INR"
    images: List[str] = []
    category: str  # tees | hoodies | jackets | pants | accessories | sneakers
    collection: str = "core"  # core | limited | anime | summer | oversized | bestseller | new
    tags: List[str] = []
    sizes: List[str] = ["S", "M", "L", "XL", "XXL"]
    colors: List[str] = ["Black"]
    fit: str = "Oversized"
    material: str = "100% Cotton 240GSM"
    care: str = "Machine wash cold. Tumble dry low."
    stock: int = 100
    is_limited: bool = False
    is_new: bool = True
    is_bestseller: bool = False
    is_active: bool = True
    rating: float = 4.7
    review_count: int = 0
    sold_count: int = 0
    created_at: datetime = Field(default_factory=now_utc)


class ProductCreate(BaseModel):
    slug: str
    name: str
    tagline: str = ""
    description: str
    price: float
    compare_at_price: Optional[float] = None
    images: List[str] = []
    category: str
    collection: str = "core"
    tags: List[str] = []
    sizes: List[str] = ["S", "M", "L", "XL", "XXL"]
    colors: List[str] = ["Black"]
    fit: str = "Oversized"
    material: str = "100% Cotton 240GSM"
    stock: int = 100
    is_limited: bool = False
    is_new: bool = True
    is_bestseller: bool = False


# ---------- CART / ORDER ----------
class CartItem(BaseModel):
    product_id: str
    name: str
    image: str
    price: float
    size: str
    color: str
    quantity: int
    slug: str


class OrderItem(CartItem):
    pass


class OrderCreate(BaseModel):
    items: List[CartItem]
    shipping_address: AddressIn
    payment_method: str = "cod"  # cod | stripe
    coupon_code: Optional[str] = None
    loyalty_redeem: int = 0  # points to redeem (1 point = ₹1)
    notes: Optional[str] = ""
    origin_url: str  # used for Stripe redirect URLs


class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    order_id: str = Field(default_factory=lambda: f"MRC{uuid.uuid4().hex[:8].upper()}")
    user_id: Optional[str] = None
    customer_email: str
    customer_name: str
    customer_phone: str
    items: List[OrderItem]
    subtotal: float
    discount: float = 0.0
    shipping_fee: float = 0.0
    tax: float = 0.0
    total: float
    currency: str = "INR"
    coupon_code: Optional[str] = None
    payment_method: str = "cod"
    payment_status: str = "pending"  # pending | paid | failed | refunded
    payment_session_id: Optional[str] = None
    fulfillment_status: str = "placed"  # placed | confirmed | printing | shipped | out_for_delivery | delivered | cancelled | returned
    shipping_address: Dict[str, Any]
    tracking_number: Optional[str] = None
    courier: Optional[str] = None
    timeline: List[Dict[str, Any]] = []
    notes: Optional[str] = ""
    created_at: datetime = Field(default_factory=now_utc)


class OrderStatusUpdate(BaseModel):
    fulfillment_status: str
    tracking_number: Optional[str] = None
    courier: Optional[str] = None
    note: Optional[str] = ""


# ---------- REVIEW ----------
class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    review_id: str = Field(default_factory=lambda: f"rev_{uuid.uuid4().hex[:10]}")
    product_id: str
    user_id: Optional[str] = None
    user_name: str
    rating: int
    title: Optional[str] = ""
    body: str
    verified: bool = True
    created_at: datetime = Field(default_factory=now_utc)


class ReviewCreate(BaseModel):
    product_id: str
    rating: int = Field(ge=1, le=5)
    title: Optional[str] = ""
    body: str


# ---------- COUPON ----------
class Coupon(BaseModel):
    model_config = ConfigDict(extra="ignore")
    code: str
    description: str = ""
    discount_type: str = "percent"  # percent | flat
    discount_value: float
    min_order: float = 0.0
    max_uses: int = 1000
    used_count: int = 0
    is_active: bool = True
    created_at: datetime = Field(default_factory=now_utc)


# ---------- AI CHAT ----------
class ChatMessage(BaseModel):
    role: str
    content: str
    timestamp: datetime = Field(default_factory=now_utc)


class ChatRequest(BaseModel):
    session_id: str
    message: str


class ChatResponse(BaseModel):
    session_id: str
    reply: str


# ---------- WISHLIST ----------
class WishlistItem(BaseModel):
    product_id: str


# ---------- PAYMENT ----------
class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    txn_id: str = Field(default_factory=lambda: f"txn_{uuid.uuid4().hex[:12]}")
    user_email: Optional[str] = None
    order_id: Optional[str] = None
    session_id: str
    amount: float
    currency: str = "INR"
    status: str = "initiated"  # initiated | paid | failed | expired
    payment_status: str = "unpaid"
    metadata: Dict[str, Any] = {}
    created_at: datetime = Field(default_factory=now_utc)


class CheckoutSessionInit(BaseModel):
    order_id: str
    origin_url: str


class CheckoutStatusOut(BaseModel):
    status: str
    payment_status: str
    order_id: Optional[str] = None
    amount: float = 0.0


# ---------- ADMIN ----------
class AdminLogin(BaseModel):
    email: EmailStr
    password: str


class DashboardStats(BaseModel):
    total_sales: float
    total_orders: int
    pending_orders: int
    total_customers: int
    total_products: int
    today_orders: int
    today_revenue: float
    low_stock_count: int
    top_products: List[Dict[str, Any]]
    revenue_by_day: List[Dict[str, Any]]
    orders_by_status: Dict[str, int]
    recent_orders: List[Dict[str, Any]]
