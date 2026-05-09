"""Seed data for MIRCHI - products, admin, sample reviews."""
import asyncio
import os
from datetime import datetime, timezone
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path
import uuid

ROOT = Path(__file__).parent
load_dotenv(ROOT / ".env")

import sys
sys.path.insert(0, str(ROOT))
from auth_utils import hash_password


def now():
    return datetime.now(timezone.utc).isoformat()


PRODUCTS = [
    # TEES
    {"slug": "ronin-oversized-tee", "name": '"RONIN" OVERSIZED TEE', "tagline": "ANIME GRAPHIC BACKPRINT",
     "price": 1499.0, "compare_at_price": 2199.0, "category": "tees", "collection": "limited",
     "description": "450GSM Organic Cotton. Hand-distressed edges. Limited edition anime-inspired backprint that channels feudal Japanese aesthetics into modern streetwear precision.",
     "images": [
         "https://images.unsplash.com/photo-1622445275576-721325763afe?w=900&q=80",
         "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&q=80",
         "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=900&q=80",
     ], "tags": ["anime", "oversized", "limited"], "is_limited": True, "is_new": True, "stock": 47, "rating": 4.9, "sold_count": 312},
    {"slug": "void-cargo-tee", "name": '"VOID" CARGO TEE', "tagline": "TECHWEAR ESSENTIALS",
     "price": 1299.0, "compare_at_price": 1799.0, "category": "tees", "collection": "core",
     "description": "Tech-fleece blend with utility chest pocket. Designed for movement, made for the underground.",
     "images": [
         "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=900&q=80",
         "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=900&q=80",
     ], "tags": ["techwear", "oversized"], "is_new": True, "stock": 80, "rating": 4.7, "sold_count": 189},
    {"slug": "cyber-summer-tee", "name": '"CYBER SUMMER" TEE', "tagline": "Y2K SUMMER DROP",
     "price": 1199.0, "category": "tees", "collection": "summer",
     "description": "Lightweight breathable cotton with reflective Y2K cyber-graphic. Built for hot Indian summers and cool nightlife.",
     "images": [
         "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900&q=80",
         "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=900&q=80",
     ], "tags": ["y2k", "summer"], "is_new": True, "stock": 120, "rating": 4.6, "sold_count": 240},
    {"slug": "old-money-tee", "name": '"OLD MONEY" TEE', "tagline": "MINIMAL HERITAGE",
     "price": 1399.0, "category": "tees", "collection": "core",
     "description": "Heavyweight pima cotton with embroidered chest crest. Timeless old-money refinement meets streetwear weight.",
     "images": [
         "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=900&q=80",
         "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=80",
     ], "tags": ["old-money", "minimal"], "is_bestseller": True, "stock": 95, "rating": 4.8, "sold_count": 412},
    {"slug": "regional-graphic-tee", "name": '"DESI VIBES" GRAPHIC TEE', "tagline": "REGIONAL CULTURE",
     "price": 1099.0, "category": "tees", "collection": "core",
     "description": "Devanagari typography meets graffiti. A love letter to the streets of Bombay and Bangalore.",
     "images": [
         "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=900&q=80",
         "https://images.unsplash.com/photo-1542406775-ade58c52d2e4?w=900&q=80",
     ], "tags": ["regional", "graphic"], "stock": 150, "rating": 4.5, "sold_count": 158},

    # HOODIES
    {"slug": "void-cargo-hoodie", "name": '"VOID" CARGO HOODIE', "tagline": "TECH-FLEECE ARMOR",
     "price": 3299.0, "compare_at_price": 4499.0, "category": "hoodies", "collection": "core",
     "description": "Tech-fleece construction. 4 utility pockets. Oversized silhouette with adjustable toggles and concealed thumbholes.",
     "images": [
         "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900&q=80",
         "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=900&q=80",
     ], "tags": ["techwear", "hoodie"], "is_bestseller": True, "stock": 60, "rating": 4.9, "sold_count": 521},
    {"slug": "midnight-hoodie", "name": '"MIDNIGHT" HOODIE', "tagline": "OBSIDIAN DROP",
     "price": 2799.0, "category": "hoodies", "collection": "core",
     "description": "Triple-stitched 380GSM French terry. The hoodie you live in.",
     "images": [
         "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=900&q=80",
         "https://images.unsplash.com/photo-1564859228273-274232fdb516?w=900&q=80",
     ], "tags": ["heavy", "oversized"], "stock": 75, "rating": 4.8, "sold_count": 287},
    {"slug": "anime-zipup", "name": '"AKIRA" ZIP-UP HOODIE', "tagline": "NEO-TOKYO COLLECTION",
     "price": 3599.0, "category": "hoodies", "collection": "anime",
     "description": "Full-zip with embroidered katakana detail. Limited anime collection — only 200 pieces ever made.",
     "images": [
         "https://images.unsplash.com/photo-1564859117-da3741fa5e1d?w=900&q=80",
         "https://images.unsplash.com/photo-1542272604-787c3835535d?w=900&q=80",
     ], "tags": ["anime", "limited"], "is_limited": True, "is_new": True, "stock": 38, "rating": 4.9, "sold_count": 162},

    # JACKETS
    {"slug": "ghost-trucker-jacket", "name": '"GHOST" TRUCKER JACKET', "tagline": "ACID-WASH DENIM",
     "price": 4999.0, "compare_at_price": 6499.0, "category": "jackets", "collection": "core",
     "description": "14oz rigid denim. Acid washed. Custom MIRCHI hardware in gunmetal finish.",
     "images": [
         "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900&q=80",
         "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=900&q=80",
     ], "tags": ["denim", "jacket"], "is_new": True, "stock": 32, "rating": 4.8, "sold_count": 198},
    {"slug": "bomber-shadow", "name": '"SHADOW" BOMBER', "tagline": "MILITARY SPEC",
     "price": 5499.0, "category": "jackets", "collection": "core",
     "description": "MA-1 bomber silhouette in matte tactical nylon. Crimson lining reveal.",
     "images": [
         "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900&q=80",
         "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=900&q=80",
     ], "tags": ["bomber", "techwear"], "stock": 28, "rating": 4.9, "sold_count": 119},

    # PANTS
    {"slug": "cargo-tactical", "name": '"TACTICAL" CARGO PANTS', "tagline": "8-POCKET UTILITY",
     "price": 2999.0, "category": "pants", "collection": "core",
     "description": "Ripstop cargo pants with 8 functional pockets. Adjustable hem with bungee.",
     "images": [
         "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=900&q=80",
         "https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?w=900&q=80",
     ], "tags": ["cargo", "techwear"], "is_bestseller": True, "stock": 90, "rating": 4.7, "sold_count": 367},
    {"slug": "wide-leg-jeans", "name": '"VOID" WIDE-LEG JEANS', "tagline": "BAGGY '90s FIT",
     "price": 2599.0, "category": "pants", "collection": "core",
     "description": "Selvedge denim. Heavy 16oz. Oversized '90s wide-leg silhouette.",
     "images": [
         "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=900&q=80",
         "https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=900&q=80",
     ], "tags": ["denim", "wide-leg"], "stock": 68, "rating": 4.6, "sold_count": 234},

    # ACCESSORIES
    {"slug": "mirchi-cap", "name": "MIRCHI EMBROIDERED CAP", "tagline": "CORE LOGO",
     "price": 899.0, "category": "accessories", "collection": "core",
     "description": "Heavyweight twill 6-panel with raised embroidery. Adjustable strapback.",
     "images": [
         "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=900&q=80",
         "https://images.unsplash.com/photo-1521369909029-2afed882baee?w=900&q=80",
     ], "tags": ["cap", "logo"], "stock": 200, "rating": 4.7, "sold_count": 612, "sizes": ["One Size"]},
    {"slug": "tactical-belt", "name": '"TACTICAL" WEBBING BELT', "tagline": "QUICK-RELEASE BUCKLE",
     "price": 799.0, "category": "accessories", "collection": "core",
     "description": "Heavy-duty nylon webbing with magnetic auto-lock buckle.",
     "images": [
         "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=80",
     ], "tags": ["belt", "tactical"], "stock": 180, "rating": 4.6, "sold_count": 289, "sizes": ["One Size"]},
    {"slug": "crossbody-bag", "name": '"VOID" CROSSBODY BAG', "tagline": "DAILY UTILITY",
     "price": 1799.0, "category": "accessories", "collection": "core",
     "description": "Cordura nylon crossbody with 3 compartments and YKK zippers.",
     "images": [
         "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=80",
     ], "tags": ["bag"], "is_new": True, "stock": 65, "rating": 4.8, "sold_count": 145, "sizes": ["One Size"]},

    # SNEAKERS
    {"slug": "obsidian-sneakers", "name": '"OBSIDIAN" LO-TOP SNEAKERS', "tagline": "HAND-FINISHED LEATHER",
     "price": 6499.0, "compare_at_price": 7999.0, "category": "sneakers", "collection": "limited",
     "description": "Italian leather lo-tops with custom MIRCHI sole unit. Each pair hand-numbered.",
     "images": [
         "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=900&q=80",
         "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=900&q=80",
     ], "tags": ["sneakers", "limited"], "is_limited": True, "stock": 24, "rating": 4.9, "sold_count": 98,
     "sizes": ["UK6","UK7","UK8","UK9","UK10","UK11"]},
    {"slug": "chunky-runner", "name": '"RUNNER" CHUNKY DAD SHOE', "tagline": "Y2K CHUNKY",
     "price": 5999.0, "category": "sneakers", "collection": "summer",
     "description": "Chunky dad shoe silhouette with mesh and suede overlays.",
     "images": [
         "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=900&q=80",
     ], "tags": ["sneakers", "y2k"], "is_new": True, "stock": 42, "rating": 4.7, "sold_count": 167,
     "sizes": ["UK6","UK7","UK8","UK9","UK10","UK11"]},

    # MORE TEES
    {"slug": "fire-graphic-tee", "name": '"AGNI" FIRE GRAPHIC TEE', "tagline": "BURN BRIGHT",
     "price": 1349.0, "category": "tees", "collection": "core",
     "description": "Hand-painted flame graphic on 280GSM heavyweight cotton.",
     "images": [
         "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=900&q=80",
     ], "tags": ["graphic", "fire"], "stock": 110, "rating": 4.6, "sold_count": 201},
    {"slug": "minimalist-white-tee", "name": "ESSENTIAL WHITE TEE", "tagline": "DAILY DRIVER",
     "price": 999.0, "category": "tees", "collection": "core",
     "description": "The perfect minimalist white tee. 250GSM combed cotton. Side seamed.",
     "images": [
         "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&q=80",
     ], "tags": ["minimal", "essential"], "is_bestseller": True, "stock": 220, "rating": 4.8, "sold_count": 845},
    {"slug": "gym-tank", "name": '"BEAST MODE" GYM TANK', "tagline": "GYMWEAR DROP",
     "price": 999.0, "category": "tees", "collection": "summer",
     "description": "Performance mesh tank with bonded seams. Built for the iron temple.",
     "images": [
         "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=900&q=80",
     ], "tags": ["gym", "tank"], "stock": 130, "rating": 4.5, "sold_count": 178},

    # MORE HOODIES
    {"slug": "festival-hoodie", "name": '"FESTIVAL" GRAPHIC HOODIE', "tagline": "DIWALI DROP",
     "price": 3199.0, "category": "hoodies", "collection": "limited",
     "description": "Limited Diwali edition with metallic gold print. Fireworks meet streetwear.",
     "images": [
         "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=900&q=80",
     ], "tags": ["festival", "limited"], "is_limited": True, "is_new": True, "stock": 55, "rating": 4.8, "sold_count": 134},
    {"slug": "anime-pullover", "name": '"NARUTO" PULLOVER HOODIE', "tagline": "ANIME COLLAB",
     "price": 3399.0, "category": "hoodies", "collection": "anime",
     "description": "Officially licensed anime pullover with sleeve embroidery.",
     "images": [
         "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=900&q=80",
     ], "tags": ["anime"], "stock": 70, "rating": 4.7, "sold_count": 198},

    # MORE PANTS
    {"slug": "joggers-tech", "name": '"TECH" JOGGERS', "tagline": "PERFORMANCE FIT",
     "price": 2299.0, "category": "pants", "collection": "core",
     "description": "Tech-fleece joggers with zip pockets and tapered cuff.",
     "images": [
         "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=900&q=80",
     ], "tags": ["jogger", "techwear"], "stock": 100, "rating": 4.6, "sold_count": 256},
    {"slug": "shorts-cargo", "name": '"VOID" CARGO SHORTS', "tagline": "SUMMER UTILITY",
     "price": 1799.0, "category": "pants", "collection": "summer",
     "description": "Knee-length cargo shorts in lightweight ripstop.",
     "images": [
         "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=900&q=80",
     ], "tags": ["shorts", "cargo"], "is_new": True, "stock": 85, "rating": 4.5, "sold_count": 134},

    # MORE ACCESSORIES
    {"slug": "beanie-knit", "name": '"WINTER" KNIT BEANIE', "tagline": "RIBBED MERINO",
     "price": 699.0, "category": "accessories", "collection": "core",
     "description": "Heavyweight ribbed knit in merino wool blend.",
     "images": [
         "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=900&q=80",
     ], "tags": ["beanie"], "stock": 150, "rating": 4.7, "sold_count": 412, "sizes": ["One Size"]},
    {"slug": "sunglasses-shield", "name": '"SHIELD" SUNGLASSES', "tagline": "CYBER SHIELD",
     "price": 1299.0, "category": "accessories", "collection": "summer",
     "description": "Wraparound shield sunglasses. UV400 protected. Cyber aesthetic.",
     "images": [
         "https://images.unsplash.com/photo-1577803645773-f96470509666?w=900&q=80",
     ], "tags": ["sunglasses"], "is_new": True, "stock": 90, "rating": 4.6, "sold_count": 187, "sizes": ["One Size"]},

    # MORE SNEAKERS
    {"slug": "high-top-canvas", "name": '"REBEL" HIGH-TOPS', "tagline": "CANVAS CLASSIC",
     "price": 3499.0, "category": "sneakers", "collection": "core",
     "description": "Heavy canvas high-tops with vulcanized rubber sole.",
     "images": [
         "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=900&q=80",
     ], "tags": ["sneakers", "canvas"], "stock": 60, "rating": 4.6, "sold_count": 209,
     "sizes": ["UK6","UK7","UK8","UK9","UK10","UK11"]},

    # MORE JACKETS
    {"slug": "windbreaker-cyber", "name": '"CYBER" WINDBREAKER', "tagline": "REFLECTIVE TECH",
     "price": 4299.0, "category": "jackets", "collection": "limited",
     "description": "3M reflective windbreaker. Glow under city lights.",
     "images": [
         "https://images.unsplash.com/photo-1591047139756-eb18d2c8d12b?w=900&q=80",
     ], "tags": ["windbreaker", "reflective"], "is_limited": True, "is_new": True, "stock": 35, "rating": 4.9, "sold_count": 87},
]


COUPONS = [
    {"code": "MIRCHI100", "description": "100 OFF first order", "discount_type": "flat", "discount_value": 100, "min_order": 999, "max_uses": 9999, "is_active": True},
    {"code": "FIRSTDROP", "description": "10% off any order", "discount_type": "percent", "discount_value": 10, "min_order": 0, "max_uses": 9999, "is_active": True},
    {"code": "LIMITED20", "description": "20% off Limited Drop", "discount_type": "percent", "discount_value": 20, "min_order": 1999, "max_uses": 5000, "is_active": True},
]


SAMPLE_REVIEWS = [
    ("ronin-oversized-tee", "Marcus K.", 5, "Insane quality", "The quality of the Ronin tee is insane. The weight is perfect and the graphic hasn't faded after multiple washes. Worth every penny."),
    ("ronin-oversized-tee", "Aarav S.", 5, "Best fit ever", "Finally a brand that gets the oversized silhouette right. MIRCHI is now my go-to for technical streetwear."),
    ("ronin-oversized-tee", "David R.", 4, "Great packaging", "The packaging alone felt like a luxury experience. Fast shipping and the tracking was seamless."),
    ("void-cargo-hoodie", "Priya M.", 5, "Tech-fleece is fire", "Heavy weight hoodie that actually feels like premium streetwear. Insane fit."),
    ("void-cargo-hoodie", "Rohan T.", 5, "10/10 drop", "Crazy attention to detail. The toggles, the pockets — everything is on point."),
    ("ghost-trucker-jacket", "Karan P.", 5, "Heritage piece", "This jacket will outlive me. Heavy denim, real hardware. MIRCHI delivers."),
    ("old-money-tee", "Sneha K.", 5, "Wardrobe staple", "Perfect minimalist tee. Wash after wash, still looks new."),
    ("obsidian-sneakers", "Vikram J.", 5, "Worth every rupee", "Italian leather feels incredible. Comfortable from day one."),
]


async def seed():
    mongo_url = os.environ["MONGO_URL"]
    db_name = os.environ["DB_NAME"]
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]

    # Clear collections (safe — local dev only)
    print("Clearing existing seed data...")
    await db.products.delete_many({})
    await db.coupons.delete_many({})
    await db.reviews.delete_many({})
    await db.users.delete_many({"email": {"$in": ["admin@mirchi.in", "demo@mirchi.in"]}})

    # Seed products
    for p in PRODUCTS:
        doc = {
            "product_id": f"prod_{uuid.uuid4().hex[:10]}",
            "slug": p["slug"],
            "name": p["name"],
            "tagline": p.get("tagline", ""),
            "description": p["description"],
            "price": p["price"],
            "compare_at_price": p.get("compare_at_price"),
            "currency": "INR",
            "images": p["images"],
            "category": p["category"],
            "collection": p["collection"],
            "tags": p.get("tags", []),
            "sizes": p.get("sizes", ["S","M","L","XL","XXL"]),
            "colors": p.get("colors", ["Black"]),
            "fit": p.get("fit", "Oversized"),
            "material": p.get("material", "100% Cotton 240GSM"),
            "care": "Machine wash cold. Tumble dry low.",
            "stock": p.get("stock", 100),
            "is_limited": p.get("is_limited", False),
            "is_new": p.get("is_new", False),
            "is_bestseller": p.get("is_bestseller", False),
            "is_active": True,
            "rating": p.get("rating", 4.7),
            "review_count": 0,
            "sold_count": p.get("sold_count", 0),
            "created_at": now(),
        }
        await db.products.insert_one(doc)
    print(f"Seeded {len(PRODUCTS)} products")

    # Seed coupons
    for c in COUPONS:
        await db.coupons.insert_one({**c, "used_count": 0, "created_at": now()})
    print(f"Seeded {len(COUPONS)} coupons")

    # Seed reviews
    for slug, name, rating, title, body in SAMPLE_REVIEWS:
        product = await db.products.find_one({"slug": slug}, {"_id": 0})
        if not product:
            continue
        await db.reviews.insert_one({
            "review_id": f"rev_{uuid.uuid4().hex[:10]}",
            "product_id": product["product_id"],
            "user_id": None,
            "user_name": name,
            "rating": rating,
            "title": title,
            "body": body,
            "verified": True,
            "created_at": now(),
        })
        await db.products.update_one(
            {"product_id": product["product_id"]},
            {"$inc": {"review_count": 1}}
        )
    print(f"Seeded {len(SAMPLE_REVIEWS)} reviews")

    # Seed admin
    await db.users.insert_one({
        "user_id": f"user_admin_{uuid.uuid4().hex[:8]}",
        "email": "admin@mirchi.in",
        "name": "Mirchi Admin",
        "password_hash": hash_password("Mirchi@2024"),
        "auth_provider": "email",
        "role": "admin",
        "phone": "+919999999999",
        "addresses": [],
        "wishlist": [],
        "loyalty_points": 0,
        "created_at": now(),
    })
    # Seed demo customer
    await db.users.insert_one({
        "user_id": f"user_demo_{uuid.uuid4().hex[:8]}",
        "email": "demo@mirchi.in",
        "name": "Demo Customer",
        "password_hash": hash_password("Demo@1234"),
        "auth_provider": "email",
        "role": "customer",
        "phone": "+918888888888",
        "addresses": [],
        "wishlist": [],
        "loyalty_points": 250,
        "created_at": now(),
    })
    print("Seeded admin (admin@mirchi.in / Mirchi@2024) and demo (demo@mirchi.in / Demo@1234)")

    client.close()
    print("Seed complete.")


if __name__ == "__main__":
    asyncio.run(seed())
