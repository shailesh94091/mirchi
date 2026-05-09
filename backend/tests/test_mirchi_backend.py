"""MIRCHI backend API regression tests."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://streetwear-hub-107.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

DEMO_EMAIL = "demo@mirchi.in"
DEMO_PASS = "Demo@1234"
ADMIN_EMAIL = "admin@mirchi.in"
ADMIN_PASS = "Mirchi@2024"
SAMPLE_SLUG = "ronin-oversized-tee"


# ---------- Fixtures ----------
@pytest.fixture(scope="session")
def s():
    sess = requests.Session()
    sess.headers.update({"Content-Type": "application/json"})
    return sess


@pytest.fixture(scope="session")
def user_token(s):
    r = s.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASS})
    if r.status_code != 200:
        pytest.skip(f"demo login failed: {r.status_code} {r.text}")
    return r.json()["token"]


@pytest.fixture(scope="session")
def admin_token(s):
    r = s.post(f"{API}/auth/admin/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASS})
    if r.status_code != 200:
        pytest.skip(f"admin login failed: {r.status_code} {r.text}")
    return r.json()["token"]


def auth(token):
    return {"Authorization": f"Bearer {token}"}


# ---------- Health ----------
class TestHealth:
    def test_root(self, s):
        r = s.get(f"{API}/")
        assert r.status_code == 200
        d = r.json()
        assert d["app"] == "MIRCHI"
        assert d["status"] == "running"


# ---------- Products ----------
class TestProducts:
    def test_list_default(self, s):
        r = s.get(f"{API}/products")
        assert r.status_code == 200
        d = r.json()
        assert "items" in d and "total" in d
        assert isinstance(d["items"], list)
        assert d["total"] >= 0

    def test_list_sort_newest(self, s):
        r = s.get(f"{API}/products", params={"sort": "newest"})
        assert r.status_code == 200
        assert isinstance(r.json()["items"], list)

    def test_list_category_tees(self, s):
        r = s.get(f"{API}/products", params={"category": "tees"})
        assert r.status_code == 200
        for p in r.json()["items"]:
            assert p["category"] == "tees"

    def test_list_collection_limited(self, s):
        r = s.get(f"{API}/products", params={"collection": "limited"})
        assert r.status_code == 200
        for p in r.json()["items"]:
            assert p["collection"] == "limited"

    def test_list_search_q(self, s):
        r = s.get(f"{API}/products", params={"q": "ronin"})
        assert r.status_code == 200
        assert r.json()["total"] >= 1

    def test_featured_sections(self, s):
        r = s.get(f"{API}/products/featured/sections")
        assert r.status_code == 200
        d = r.json()
        for k in ("new_drops", "bestsellers", "limited", "anime"):
            assert k in d
            assert isinstance(d[k], list)

    def test_get_product_by_slug(self, s):
        r = s.get(f"{API}/products/{SAMPLE_SLUG}")
        assert r.status_code == 200
        d = r.json()
        assert d["product"]["slug"] == SAMPLE_SLUG
        assert isinstance(d["related"], list)
        assert isinstance(d["reviews"], list)

    def test_get_product_invalid_slug(self, s):
        r = s.get(f"{API}/products/this-slug-does-not-exist-xyz")
        assert r.status_code == 404


# ---------- Auth ----------
class TestAuth:
    def test_signup_new(self, s):
        email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        r = s.post(f"{API}/auth/signup", json={"email": email, "password": "Pass@1234", "name": "Test User"})
        assert r.status_code == 200, r.text
        d = r.json()
        assert "token" in d
        assert d["user"]["email"] == email
        assert "password_hash" not in d["user"]

    def test_signup_duplicate(self, s):
        r = s.post(f"{API}/auth/signup", json={"email": DEMO_EMAIL, "password": "x", "name": "x"})
        assert r.status_code == 400

    def test_login_demo(self, s):
        r = s.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASS})
        assert r.status_code == 200
        d = r.json()
        assert "token" in d
        assert d["user"]["email"] == DEMO_EMAIL

    def test_login_wrong_password(self, s):
        r = s.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_admin_login(self, s):
        r = s.post(f"{API}/auth/admin/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASS})
        assert r.status_code == 200
        assert r.json()["user"]["role"] == "admin"

    def test_admin_login_non_admin(self, s):
        r = s.post(f"{API}/auth/admin/login", json={"email": DEMO_EMAIL, "password": DEMO_PASS})
        assert r.status_code == 401

    def test_me_with_token(self, s, user_token):
        r = s.get(f"{API}/auth/me", headers=auth(user_token))
        assert r.status_code == 200
        assert r.json()["email"] == DEMO_EMAIL

    def test_me_without_token(self, s):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_logout(self, s, user_token):
        r = s.post(f"{API}/auth/logout", headers=auth(user_token))
        assert r.status_code == 200
        assert r.json().get("ok") is True


# ---------- Coupons ----------
class TestCoupons:
    def test_mirchi100_flat(self, s):
        r = s.post(f"{API}/coupons/validate", json={"code": "MIRCHI100", "subtotal": 1500})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["code"] == "MIRCHI100"
        assert d["discount"] == 100

    def test_firstdrop_percent(self, s):
        r = s.post(f"{API}/coupons/validate", json={"code": "FIRSTDROP", "subtotal": 1000})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["code"] == "FIRSTDROP"
        assert d["discount"] == 100  # 10% of 1000

    def test_invalid(self, s):
        r = s.post(f"{API}/coupons/validate", json={"code": "NOPE_XYZ", "subtotal": 1500})
        assert r.status_code == 404

    def test_below_min_order(self, s):
        # MIRCHI100 min 999
        r = s.post(f"{API}/coupons/validate", json={"code": "MIRCHI100", "subtotal": 100})
        assert r.status_code == 400


# ---------- Orders ----------
def _sample_address():
    return {
        "full_name": "Test User",
        "phone": "9999999999",
        "line1": "Test Street 1",
        "line2": "",
        "city": "Mumbai",
        "state": "MH",
        "pincode": "400001",
        "country": "India",
    }


def _sample_items(s):
    r = s.get(f"{API}/products/{SAMPLE_SLUG}")
    p = r.json()["product"]
    return [{
        "product_id": p["product_id"],
        "name": p["name"],
        "image": (p.get("images") or [""])[0],
        "price": p["price"],
        "size": "L",
        "color": (p.get("colors") or ["Black"])[0],
        "quantity": 1,
        "slug": p["slug"],
    }]


class TestOrders:
    def test_create_cod_guest(self, s):
        items = _sample_items(s)
        # ensure subtotal under 1499 to test shipping_fee=99 path? sample tee may be high
        body = {
            "items": items,
            "shipping_address": _sample_address(),
            "payment_method": "cod",
            "origin_url": BASE_URL,
        }
        r = s.post(f"{API}/orders", json=body)
        assert r.status_code == 200, r.text
        d = r.json()
        order = d["order"]
        assert order["order_id"].startswith("MRC")
        # totals
        sub = items[0]["price"]
        expected_ship = 0.0 if sub >= 1499 else 99.0
        expected_tax = round(sub * 0.05, 2)
        expected_total = round(sub + expected_ship + expected_tax, 2)
        assert order["subtotal"] == sub
        assert order["shipping_fee"] == expected_ship
        assert order["tax"] == expected_tax
        assert order["total"] == expected_total
        assert any(t["status"] == "placed" for t in order["timeline"])
        # Save for tracking test
        TestOrders.guest_order_id = order["order_id"]

    def test_create_stripe(self, s):
        items = _sample_items(s)
        body = {
            "items": items,
            "shipping_address": _sample_address(),
            "payment_method": "stripe",
            "origin_url": BASE_URL,
        }
        r = s.post(f"{API}/orders", json=body)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d.get("checkout_url")
        assert d.get("session_id")
        TestOrders.stripe_session_id = d["session_id"]

    def test_track_order(self, s):
        oid = getattr(TestOrders, "guest_order_id", None)
        assert oid, "no order created"
        r = s.get(f"{API}/orders/track/{oid}")
        assert r.status_code == 200
        d = r.json()
        assert d["order_id"] == oid
        assert "timeline" in d
        assert len(d["timeline"]) >= 1

    def test_track_invalid(self, s):
        r = s.get(f"{API}/orders/track/MRCDEADBEEF")
        assert r.status_code == 404

    def test_list_my_orders_auth(self, s, user_token):
        r = s.get(f"{API}/orders", headers=auth(user_token))
        assert r.status_code == 200
        assert "orders" in r.json()

    def test_list_my_orders_no_auth(self, s):
        r = requests.get(f"{API}/orders")
        assert r.status_code == 401


# ---------- Wishlist ----------
class TestWishlist:
    def test_get_wishlist_auth(self, s, user_token):
        r = s.get(f"{API}/wishlist", headers=auth(user_token))
        assert r.status_code == 200
        assert "items" in r.json()

    def test_get_wishlist_no_auth(self, s):
        r = requests.get(f"{API}/wishlist")
        assert r.status_code == 401

    def test_toggle_wishlist(self, s, user_token):
        prods = s.get(f"{API}/products").json()["items"]
        pid = prods[0]["product_id"]
        r1 = s.post(f"{API}/wishlist/toggle", headers=auth(user_token), json={"product_id": pid})
        assert r1.status_code == 200
        # toggle off
        r2 = s.post(f"{API}/wishlist/toggle", headers=auth(user_token), json={"product_id": pid})
        assert r2.status_code == 200
        assert r1.json()["in_wishlist"] != r2.json()["in_wishlist"]


# ---------- Addresses ----------
class TestAddresses:
    def test_add_and_list(self, s, user_token):
        r = s.post(f"{API}/account/addresses", headers=auth(user_token), json=_sample_address())
        assert r.status_code == 200
        assert isinstance(r.json()["addresses"], list)
        r2 = s.get(f"{API}/account/addresses", headers=auth(user_token))
        assert r2.status_code == 200
        assert len(r2.json()["addresses"]) >= 1


# ---------- Reviews ----------
class TestReviews:
    def test_create_review(self, s, user_token):
        prod = s.get(f"{API}/products/{SAMPLE_SLUG}").json()["product"]
        before = prod.get("review_count", 0)
        r = s.post(f"{API}/reviews", headers=auth(user_token), json={
            "product_id": prod["product_id"],
            "rating": 5,
            "title": "Test review",
            "body": "Great quality streetwear",
        })
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["rating"] == 5
        assert d["product_id"] == prod["product_id"]
        # verify increment
        after = s.get(f"{API}/products/{SAMPLE_SLUG}").json()["product"]
        assert after.get("review_count", 0) == before + 1


# ---------- AI Chat ----------
class TestAIChat:
    def test_chat_and_history(self, s):
        sid = "test_xyz"
        r = s.post(f"{API}/ai/chat", json={"session_id": sid, "message": "Recommend an oversized tee"}, timeout=60)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["session_id"] == sid
        assert isinstance(d["reply"], str) and len(d["reply"]) > 0
        # history
        h = s.get(f"{API}/ai/chat/{sid}/history")
        assert h.status_code == 200
        msgs = h.json()["messages"]
        assert len(msgs) >= 2


# ---------- Admin ----------
class TestAdmin:
    def test_dashboard_admin(self, s, admin_token):
        r = s.get(f"{API}/admin/dashboard", headers=auth(admin_token))
        assert r.status_code == 200, r.text
        d = r.json()
        for k in ("total_sales", "total_orders", "today_orders", "low_stock_count",
                  "top_products", "revenue_by_day", "orders_by_status", "recent_orders"):
            assert k in d, f"missing {k}"

    def test_dashboard_no_admin(self, s, user_token):
        r = s.get(f"{API}/admin/dashboard", headers=auth(user_token))
        assert r.status_code == 403

    def test_admin_products_list(self, s, admin_token):
        r = s.get(f"{API}/admin/products", headers=auth(admin_token))
        assert r.status_code == 200
        assert "items" in r.json()

    def test_admin_create_update_delete_product(self, s, admin_token):
        slug = f"test-product-{uuid.uuid4().hex[:8]}"
        payload = {
            "slug": slug,
            "name": "TEST Product",
            "description": "desc",
            "price": 999.0,
            "category": "tees",
        }
        r = s.post(f"{API}/admin/products", headers=auth(admin_token), json=payload)
        assert r.status_code == 200, r.text
        prod = r.json()
        pid = prod["product_id"]
        assert prod["slug"] == slug

        # update
        r2 = s.put(f"{API}/admin/products/{pid}", headers=auth(admin_token), json={"price": 1299.0})
        assert r2.status_code == 200
        assert r2.json()["price"] == 1299.0

        # delete (soft archive)
        r3 = s.delete(f"{API}/admin/products/{pid}", headers=auth(admin_token))
        assert r3.status_code == 200
        # confirm soft archived
        items = s.get(f"{API}/admin/products", headers=auth(admin_token)).json()["items"]
        deleted = next((p for p in items if p["product_id"] == pid), None)
        assert deleted is not None
        assert deleted["is_active"] is False

    def test_admin_orders_list(self, s, admin_token):
        r = s.get(f"{API}/admin/orders", headers=auth(admin_token))
        assert r.status_code == 200
        assert "items" in r.json()

    def test_admin_update_order_status(self, s, admin_token):
        oid = getattr(TestOrders, "guest_order_id", None)
        if not oid:
            pytest.skip("no order")
        r = s.put(f"{API}/admin/orders/{oid}/status", headers=auth(admin_token), json={
            "fulfillment_status": "confirmed",
            "note": "Test confirmed",
        })
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["fulfillment_status"] == "confirmed"
        assert any(t["status"] == "confirmed" for t in d["timeline"])

    def test_admin_customers(self, s, admin_token):
        r = s.get(f"{API}/admin/customers", headers=auth(admin_token))
        assert r.status_code == 200
        items = r.json()["items"]
        assert isinstance(items, list)
        if items:
            u = items[0]
            assert "order_count" in u
            assert "lifetime_value" in u


# ---------- Stripe checkout status ----------
class TestStripeStatus:
    def test_checkout_status_unknown(self, s):
        # Endpoint should not crash even if session is invalid
        r = s.get(f"{API}/checkout/status/cs_test_invalid_xyz")
        # 4xx acceptable, must not be 5xx
        assert r.status_code < 500, f"Unexpected 5xx: {r.status_code} {r.text}"

    def test_checkout_status_real_session(self, s):
        sid = getattr(TestOrders, "stripe_session_id", None)
        if not sid:
            pytest.skip("no stripe session")
        r = s.get(f"{API}/checkout/status/{sid}")
        assert r.status_code == 200, r.text
        d = r.json()
        assert "status" in d and "payment_status" in d
