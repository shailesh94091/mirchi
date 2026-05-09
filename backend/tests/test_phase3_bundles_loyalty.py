"""MIRCHI Phase 3 backend tests — Bundles, Loyalty, Influencer/Wholesale notifications, PWA.

Reuses creds/products via test_credentials.md:
- demo@mirchi.in / Demo@1234 (250 loyalty pts seeded)
- admin@mirchi.in / Mirchi@2024
- Sample tee slugs: ronin-oversized-tee, void-cargo-tee, old-money-tee
"""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get(
    "REACT_APP_BACKEND_URL",
    "https://streetwear-hub-107.preview.emergentagent.com",
).rstrip("/")
API = f"{BASE_URL}/api"

DEMO_EMAIL = "demo@mirchi.in"
DEMO_PASS = "Demo@1234"
TEE_SLUGS = ["ronin-oversized-tee", "void-cargo-tee", "old-money-tee"]


# ---------- Fixtures ----------
@pytest.fixture(scope="session")
def s():
    sess = requests.Session()
    sess.headers.update({"Content-Type": "application/json"})
    return sess


@pytest.fixture(scope="session")
def demo_token(s):
    r = s.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASS})
    if r.status_code != 200:
        pytest.skip(f"demo login failed: {r.status_code} {r.text}")
    return r.json()["token"]


def auth(t):
    return {"Authorization": f"Bearer {t}"}


@pytest.fixture(scope="session")
def tees(s):
    """Fetch 3 tee products for bundle/cart tests."""
    out = []
    for slug in TEE_SLUGS:
        r = s.get(f"{API}/products/{slug}")
        if r.status_code != 200:
            pytest.skip(f"tee {slug} not in db")
        p = r.json()["product"]
        out.append(p)
    return out


def _cart_item(p, qty=1, size="L"):
    return {
        "product_id": p["product_id"],
        "name": p["name"],
        "image": (p.get("images") or [""])[0],
        "price": p["price"],
        "size": size,
        "color": (p.get("colors") or ["Black"])[0],
        "quantity": qty,
        "slug": p["slug"],
    }


def _addr():
    return {
        "full_name": "Phase3 Tester",
        "phone": "9999999999",
        "line1": "Phase3 Lane",
        "line2": "",
        "city": "Mumbai",
        "state": "MH",
        "pincode": "400001",
        "country": "India",
    }


# ---------- BUNDLES ----------
class TestBundles:
    def test_list_5_bundles(self, s):
        r = s.get(f"{API}/bundles")
        assert r.status_code == 200
        data = r.json()["bundles"]
        assert len(data) == 5
        ids = {b["id"] for b in data}
        assert ids == {"tees-2", "tees-3", "hoodies-2", "accessories-3", "any-5"}
        # spot-check shape
        b3 = next(b for b in data if b["id"] == "tees-3")
        assert b3["category"] == "tees" and b3["min_qty"] == 3 and b3["discount_percent"] == 25

    def test_preview_empty(self, s):
        r = s.post(f"{API}/bundles/preview", json={"items": []})
        assert r.status_code == 200
        assert r.json() == {"discount": 0.0, "applied": []}

    def test_preview_3_tees_25pct(self, s, tees):
        items = [_cart_item(p, qty=1) for p in tees]
        r = s.post(f"{API}/bundles/preview", json={"items": items})
        assert r.status_code == 200
        d = r.json()
        sub = sum(p["price"] for p in tees)
        # tees-3 = 25% on tees subtotal
        expected = round(sub * 0.25, 2)
        # may also stack any-5? 3 items only, so no any-5
        assert any(b["id"] == "tees-3" for b in d["applied"])
        # discount close to expected
        assert abs(d["discount"] - expected) < 0.5, d

    def test_preview_2_tees_15pct(self, s, tees):
        items = [_cart_item(tees[0], qty=1), _cart_item(tees[1], qty=1)]
        r = s.post(f"{API}/bundles/preview", json={"items": items})
        assert r.status_code == 200
        d = r.json()
        assert any(b["id"] == "tees-2" for b in d["applied"])
        sub = sum(i["price"] for i in items)
        assert abs(d["discount"] - round(sub * 0.15, 2)) < 0.5


# ---------- LOYALTY (read) ----------
class TestLoyaltyRead:
    def test_loyalty_requires_auth(self, s):
        r = requests.get(f"{API}/account/loyalty")
        assert r.status_code == 401

    def test_loyalty_demo_has_points(self, s, demo_token):
        r = s.get(f"{API}/account/loyalty", headers=auth(demo_token))
        assert r.status_code == 200, r.text
        d = r.json()
        assert "points" in d and "history" in d
        assert isinstance(d["history"], list)
        # demo seed = 250 (may have been depleted by prior runs; assert >= 0 and capture)
        assert d["points"] >= 0
        TestLoyaltyRead.points_before = d["points"]


# ---------- ORDERS w/ Bundles + Loyalty ----------
class TestOrderBundleLoyalty:
    def test_order_with_3_tees_auto_applies_bundle(self, s, demo_token, tees):
        items = [_cart_item(p, qty=1) for p in tees]
        body = {
            "items": items,
            "shipping_address": _addr(),
            "payment_method": "cod",
            "origin_url": BASE_URL,
        }
        r = s.post(f"{API}/orders", headers=auth(demo_token), json=body)
        assert r.status_code == 200, r.text
        order = r.json()["order"]
        assert order["bundle_discount"] > 0, order
        assert any(b["id"] == "tees-3" for b in order.get("bundles_applied", []))
        TestOrderBundleLoyalty.last_order_id = order["order_id"]

    def test_order_with_coupon_bundle_loyalty_stacks(self, s, demo_token, tees):
        # Re-check current points
        lr = s.get(f"{API}/account/loyalty", headers=auth(demo_token)).json()
        pts = lr["points"]
        if pts < 50:
            pytest.skip(f"not enough loyalty pts to test redemption (have {pts})")
        items = [_cart_item(p, qty=1) for p in tees]
        body = {
            "items": items,
            "shipping_address": _addr(),
            "payment_method": "cod",
            "origin_url": BASE_URL,
            "coupon_code": "FIRSTDROP",
            "loyalty_redeem": 50,
        }
        r = s.post(f"{API}/orders", headers=auth(demo_token), json=body)
        assert r.status_code == 200, r.text
        order = r.json()["order"]
        assert order["coupon_discount"] > 0, "coupon not applied"
        assert order["bundle_discount"] > 0, "bundle not applied"
        assert order["loyalty_redeem"] == 50, order
        # Verify points deducted (-50 redeem, +earn from COD 1%)
        lr2 = s.get(f"{API}/account/loyalty", headers=auth(demo_token)).json()
        # earn is int(subtotal * 0.01) credited on COD
        sub = order["subtotal"]
        expected_earn = int(sub * 0.01)
        assert lr2["points"] == pts - 50 + expected_earn, f"expected {pts-50+expected_earn} got {lr2['points']}"
        # History should show redeem entry
        kinds = [h.get("type") for h in lr2["history"]]
        assert "redeem" in kinds and "earn" in kinds
        TestOrderBundleLoyalty.stacked_order_id = order["order_id"]

    def test_loyalty_redeem_capped_at_50pct(self, s, demo_token, tees):
        # Try to redeem way more than allowed; should silently cap
        lr = s.get(f"{API}/account/loyalty", headers=auth(demo_token)).json()
        pts_before = lr["points"]
        if pts_before < 5:
            pytest.skip("not enough points")
        items = [_cart_item(tees[0], qty=1)]  # small subtotal to enforce cap
        sub = items[0]["price"]
        max_allowed = min(pts_before, int(sub * 0.5))
        body = {
            "items": items,
            "shipping_address": _addr(),
            "payment_method": "cod",
            "origin_url": BASE_URL,
            "loyalty_redeem": pts_before + 100000,  # absurdly large
        }
        r = s.post(f"{API}/orders", headers=auth(demo_token), json=body)
        assert r.status_code == 200, r.text
        order = r.json()["order"]
        assert order["loyalty_redeem"] == max_allowed, (order["loyalty_redeem"], max_allowed)

    def test_cod_credits_1pct_earnback(self, s, demo_token, tees):
        # Place a fresh COD order and verify 1% earn was credited
        lr = s.get(f"{API}/account/loyalty", headers=auth(demo_token)).json()
        pts_before = lr["points"]
        items = [_cart_item(tees[0], qty=1)]
        body = {
            "items": items,
            "shipping_address": _addr(),
            "payment_method": "cod",
            "origin_url": BASE_URL,
        }
        r = s.post(f"{API}/orders", headers=auth(demo_token), json=body)
        assert r.status_code == 200, r.text
        order = r.json()["order"]
        # Server credits earn = int(subtotal * 0.01), not total
        expected_earn = int(order["subtotal"] * 0.01)
        # tiny window for write
        time.sleep(0.5)
        lr2 = s.get(f"{API}/account/loyalty", headers=auth(demo_token)).json()
        # expected delta = expected_earn (no redeem this order)
        delta = lr2["points"] - pts_before
        assert delta == expected_earn, f"earnback mismatch delta={delta} expected={expected_earn} total={order['total']}"
        kinds = [h.get("type") for h in lr2["history"][:3]]
        assert "earn" in kinds, kinds

    def test_guest_loyalty_redeem_ignored(self, s, tees):
        """No user → loyalty_redeem must be silently ignored, not error."""
        items = [_cart_item(tees[0], qty=1)]
        body = {
            "items": items,
            "shipping_address": _addr(),
            "payment_method": "cod",
            "origin_url": BASE_URL,
            "loyalty_redeem": 100,
        }
        r = requests.post(f"{API}/orders", json=body)
        assert r.status_code == 200, r.text
        order = r.json()["order"]
        assert order["loyalty_redeem"] == 0, order


# ---------- INFLUENCER / WHOLESALE NOTIFICATIONS ----------
class TestInfluencerWholesale:
    def test_influencer_app(self, s):
        body = {
            "name": "Test Creator",
            "email": f"creator_{uuid.uuid4().hex[:6]}@example.com",
            "instagram": "@testcreator",
            "followers": "10k-50k",
            "pitch": "I post anime streetwear hauls.",
        }
        r = s.post(f"{API}/notifications/influencer-application", json=body)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d.get("ok") is True

    def test_wholesale_app(self, s):
        body = {
            "business_name": "TEST Boutique",
            "contact_name": "Jane Buyer",
            "email": f"biz_{uuid.uuid4().hex[:6]}@example.com",
            "phone": "9876543210",
            "city": "Bangalore",
            "monthly_volume": "100-500",
        }
        r = s.post(f"{API}/notifications/wholesale-application", json=body)
        assert r.status_code == 200, r.text
        assert r.json().get("ok") is True


# ---------- PWA ----------
class TestPWA:
    def test_manifest(self, s):
        r = requests.get(f"{BASE_URL}/manifest.json")
        assert r.status_code == 200, r.text[:200]
        # must be valid JSON
        d = r.json()
        assert "name" in d
        # spec says name == 'MIRCHI — Premium Indian Streetwear'
        assert "MIRCHI" in d["name"]

    def test_service_worker(self, s):
        r = requests.get(f"{BASE_URL}/sw.js")
        assert r.status_code == 200
        assert "self" in r.text or "serviceWorker" in r.text or "addEventListener" in r.text
