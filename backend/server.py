from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
from jose import jwt, JWTError
from passlib.context import CryptContext
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
)
import os, uuid, json, base64, logging
from datetime import datetime, timezone
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ.get('JWT_SECRET', 'fallback_secret')
JWT_ALGORITHM = "HS256"
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ============ MODELS ============

class UserCreate(BaseModel):
    email: str
    password: str
    name: str = ""

class UserLogin(BaseModel):
    email: str
    password: str

class ProductCreate(BaseModel):
    name: str
    description: str = ""
    category: str = "rings"
    images: List[Dict] = []
    base_price: float = 0.0
    variations: List[Dict] = []
    sale_active: bool = False
    sale_percent: float = 0.0
    stock: int = 0
    featured: bool = False
    alt_text: str = ""

class CartItemAdd(BaseModel):
    product_id: str
    quantity: int = 1
    selected_variations: Dict[str, str] = {}

class CartItemUpdate(BaseModel):
    item_id: str
    quantity: int

class CheckoutRequest(BaseModel):
    origin_url: str
    cart_id: str
    shipping_info: Dict = {}

class ChatMessageCreate(BaseModel):
    room_id: str = ""
    sender_name: str = ""
    sender_email: str = ""
    message: str
    sender_type: str = "customer"

class BulkUpdateRequest(BaseModel):
    product_ids: List[str]
    updates: Dict

class SaleToggleRequest(BaseModel):
    product_ids: List[str]
    sale_active: bool
    sale_percent: float = 0.0

# ============ AUTH HELPERS ============

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_token(data: dict) -> str:
    return jwt.encode({**data, "exp": datetime.now(timezone.utc).timestamp() + 86400 * 7}, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request):
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(auth[7:], JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(401, "User not found")
        return user
    except JWTError:
        raise HTTPException(401, "Invalid token")

async def get_admin_user(request: Request):
    user = await get_current_user(request)
    if user.get("role") != "admin":
        raise HTTPException(403, "Admin access required")
    return user

# ============ AUTH ROUTES ============

@api_router.post("/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(401, "Invalid credentials")
    token = create_token({"user_id": user["id"], "role": user["role"]})
    return {"token": token, "user": {k: v for k, v in user.items() if k != "password_hash"}}

@api_router.post("/auth/register")
async def register(data: UserCreate):
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(400, "Email already registered")
    user = {
        "id": str(uuid.uuid4()),
        "email": data.email,
        "password_hash": hash_password(data.password),
        "name": data.name or data.email.split("@")[0],
        "role": "customer",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user)
    token = create_token({"user_id": user["id"], "role": user["role"]})
    return {"token": token, "user": {k: v for k, v in user.items() if k not in ["password_hash", "_id"]}}

@api_router.get("/auth/me")
async def get_me(user=Depends(get_current_user)):
    return {k: v for k, v in user.items() if k != "password_hash"}

# ============ PRODUCT ROUTES ============

@api_router.get("/products")
async def get_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    featured: Optional[bool] = None,
    on_sale: Optional[bool] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    page: int = 1,
    limit: int = 50
):
    query = {}
    if category:
        query["category"] = category
    if featured is not None:
        query["featured"] = featured
    if on_sale:
        query["sale_active"] = True
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    if min_price is not None:
        query["base_price"] = {"$gte": min_price}
    if max_price is not None:
        query.setdefault("base_price", {})["$lte"] = max_price

    total = await db.products.count_documents(query)
    skip = (page - 1) * limit
    products = await db.products.find(query, {"_id": 0}).skip(skip).limit(limit).to_list(limit)
    return {"products": products, "total": total, "page": page, "pages": (total + limit - 1) // limit}

@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(404, "Product not found")
    return product

@api_router.get("/categories")
async def get_categories():
    categories = await db.products.distinct("category")
    return {"categories": categories}

# ============ CART ROUTES ============

@api_router.get("/cart/{cart_id}")
async def get_cart(cart_id: str):
    cart = await db.carts.find_one({"id": cart_id}, {"_id": 0})
    if not cart:
        return {"id": cart_id, "items": [], "total": 0.0}
    # Enrich with product data
    for item in cart.get("items", []):
        product = await db.products.find_one({"id": item["product_id"]}, {"_id": 0})
        if product:
            item["product"] = product
    return cart

@api_router.post("/cart/add")
async def add_to_cart(data: CartItemAdd, cart_id: str = Query(...)):
    product = await db.products.find_one({"id": data.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(404, "Product not found")

    # Calculate price with variations
    price = product["base_price"]
    for var in product.get("variations", []):
        selected = data.selected_variations.get(var["name"])
        if selected:
            for opt in var["options"]:
                if opt["value"] == selected:
                    price += opt["price_modifier"]
                    break

    # Apply sale
    if product.get("sale_active") and product.get("sale_percent", 0) > 0:
        price = round(price * (1 - product["sale_percent"] / 100), 2)

    cart = await db.carts.find_one({"id": cart_id})
    item = {
        "item_id": str(uuid.uuid4()),
        "product_id": data.product_id,
        "quantity": data.quantity,
        "selected_variations": data.selected_variations,
        "unit_price": price,
        "product_name": product["name"],
        "product_image": product["images"][0]["url"] if product.get("images") else ""
    }

    if cart:
        items = cart.get("items", [])
        # Check if same product with same variations exists
        found = False
        for existing in items:
            if existing["product_id"] == data.product_id and existing.get("selected_variations") == data.selected_variations:
                existing["quantity"] += data.quantity
                found = True
                break
        if not found:
            items.append(item)
        total = sum(i["unit_price"] * i["quantity"] for i in items)
        await db.carts.update_one({"id": cart_id}, {"$set": {"items": items, "total": round(total, 2), "updated_at": datetime.now(timezone.utc).isoformat()}})
    else:
        total = item["unit_price"] * item["quantity"]
        await db.carts.insert_one({"id": cart_id, "items": [item], "total": round(total, 2), "updated_at": datetime.now(timezone.utc).isoformat()})

    cart = await db.carts.find_one({"id": cart_id}, {"_id": 0})
    return cart

@api_router.put("/cart/update")
async def update_cart_item(data: CartItemUpdate, cart_id: str = Query(...)):
    cart = await db.carts.find_one({"id": cart_id})
    if not cart:
        raise HTTPException(404, "Cart not found")
    items = cart.get("items", [])
    if data.quantity <= 0:
        items = [i for i in items if i["item_id"] != data.item_id]
    else:
        for i in items:
            if i["item_id"] == data.item_id:
                i["quantity"] = data.quantity
                break
    total = sum(i["unit_price"] * i["quantity"] for i in items)
    await db.carts.update_one({"id": cart_id}, {"$set": {"items": items, "total": round(total, 2), "updated_at": datetime.now(timezone.utc).isoformat()}})
    return await db.carts.find_one({"id": cart_id}, {"_id": 0})

@api_router.delete("/cart/remove/{item_id}")
async def remove_cart_item(item_id: str, cart_id: str = Query(...)):
    cart = await db.carts.find_one({"id": cart_id})
    if not cart:
        raise HTTPException(404, "Cart not found")
    items = [i for i in cart.get("items", []) if i["item_id"] != item_id]
    total = sum(i["unit_price"] * i["quantity"] for i in items)
    await db.carts.update_one({"id": cart_id}, {"$set": {"items": items, "total": round(total, 2)}})
    return await db.carts.find_one({"id": cart_id}, {"_id": 0})

# ============ STRIPE CHECKOUT ============

@api_router.post("/checkout/create-session")
async def create_checkout_session(data: CheckoutRequest, request: Request):
    cart = await db.carts.find_one({"id": data.cart_id}, {"_id": 0})
    if not cart or not cart.get("items"):
        raise HTTPException(400, "Cart is empty")

    # Recalculate total from DB prices (security)
    total = 0.0
    for item in cart["items"]:
        product = await db.products.find_one({"id": item["product_id"]}, {"_id": 0})
        if product:
            price = product["base_price"]
            for var in product.get("variations", []):
                selected = item.get("selected_variations", {}).get(var["name"])
                if selected:
                    for opt in var["options"]:
                        if opt["value"] == selected:
                            price += opt["price_modifier"]
                            break
            if product.get("sale_active") and product.get("sale_percent", 0) > 0:
                price = round(price * (1 - product["sale_percent"] / 100), 2)
            total += price * item["quantity"]

    total = round(total, 2)
    origin = data.origin_url.rstrip("/")
    success_url = f"{origin}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin}/cart"

    host_url = str(request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)

    checkout_req = CheckoutSessionRequest(
        amount=float(total),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={"cart_id": data.cart_id, "order_type": "jewelry_purchase"}
    )
    session = await stripe_checkout.create_checkout_session(checkout_req)

    # Create payment transaction record
    txn = {
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "amount": total,
        "currency": "usd",
        "status": "initiated",
        "payment_status": "pending",
        "metadata": {"cart_id": data.cart_id},
        "cart_snapshot": cart["items"],
        "shipping_info": data.shipping_info,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payment_transactions.insert_one(txn)

    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, request: Request):
    host_url = str(request.base_url)
    webhook_url = f"{host_url}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    status = await stripe_checkout.get_checkout_status(session_id)

    # Update payment transaction
    txn = await db.payment_transactions.find_one({"session_id": session_id})
    if txn:
        new_status = "completed" if status.payment_status == "paid" else ("expired" if status.status == "expired" else "pending")
        # Only update if not already completed (prevent double processing)
        if txn.get("status") != "completed":
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {"status": new_status, "payment_status": status.payment_status, "updated_at": datetime.now(timezone.utc).isoformat()}}
            )
            # If paid, create order
            if status.payment_status == "paid" and txn.get("status") != "completed":
                order = {
                    "id": str(uuid.uuid4()),
                    "items": txn.get("cart_snapshot", []),
                    "total": txn["amount"],
                    "currency": "usd",
                    "status": "confirmed",
                    "payment_session_id": session_id,
                    "shipping_info": txn.get("shipping_info", {}),
                    "created_at": datetime.now(timezone.utc).isoformat()
                }
                await db.orders.insert_one(order)
                # Clear cart
                cart_id = txn.get("metadata", {}).get("cart_id")
                if cart_id:
                    await db.carts.update_one({"id": cart_id}, {"$set": {"items": [], "total": 0.0}})

    return {
        "status": status.status,
        "payment_status": status.payment_status,
        "amount_total": status.amount_total,
        "currency": status.currency
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    try:
        host_url = str(request.base_url)
        webhook_url = f"{host_url}api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
        event = await stripe_checkout.handle_webhook(body, sig)
        if event.payment_status == "paid":
            await db.payment_transactions.update_one(
                {"session_id": event.session_id},
                {"$set": {"status": "completed", "payment_status": "paid", "updated_at": datetime.now(timezone.utc).isoformat()}}
            )
        return {"status": "ok"}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"status": "error"}

# ============ CHAT ROUTES ============

@api_router.post("/chat/start")
async def start_chat(data: ChatMessageCreate):
    room_id = str(uuid.uuid4())
    room = {
        "id": room_id,
        "customer_name": data.sender_name,
        "customer_email": data.sender_email,
        "status": "active",
        "unread_admin": 1,
        "last_message": data.message,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    await db.chat_rooms.insert_one(room)
    msg = {
        "id": str(uuid.uuid4()),
        "room_id": room_id,
        "sender_type": "customer",
        "sender_name": data.sender_name,
        "message": data.message,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    await db.chat_messages.insert_one(msg)
    return {"room_id": room_id, "message": "Chat started"}

@api_router.post("/chat/send")
async def send_chat_message(data: ChatMessageCreate):
    msg = {
        "id": str(uuid.uuid4()),
        "room_id": data.room_id,
        "sender_type": data.sender_type,
        "sender_name": data.sender_name,
        "message": data.message,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    await db.chat_messages.insert_one(msg)
    # Update room
    unread_field = "unread_admin" if data.sender_type == "customer" else "unread_customer"
    await db.chat_rooms.update_one(
        {"id": data.room_id},
        {"$set": {"last_message": data.message, "updated_at": datetime.now(timezone.utc).isoformat()}, "$inc": {unread_field: 1}}
    )
    return {"status": "sent"}

@api_router.get("/chat/messages/{room_id}")
async def get_chat_messages(room_id: str, after: Optional[str] = None):
    query = {"room_id": room_id}
    if after:
        query["timestamp"] = {"$gt": after}
    messages = await db.chat_messages.find(query, {"_id": 0}).sort("timestamp", 1).to_list(500)
    # Mark as read
    await db.chat_rooms.update_one({"id": room_id}, {"$set": {"unread_customer": 0}})
    return {"messages": messages}

@api_router.get("/chat/rooms")
async def get_chat_rooms(user=Depends(get_admin_user)):
    rooms = await db.chat_rooms.find({}, {"_id": 0}).sort("updated_at", -1).to_list(100)
    return {"rooms": rooms}

@api_router.put("/chat/rooms/{room_id}/read")
async def mark_room_read(room_id: str, user=Depends(get_admin_user)):
    await db.chat_rooms.update_one({"id": room_id}, {"$set": {"unread_admin": 0}})
    return {"status": "ok"}

@api_router.get("/chat/unread-count")
async def get_unread_count():
    pipeline = [{"$match": {"unread_admin": {"$gt": 0}}}, {"$group": {"_id": None, "total": {"$sum": "$unread_admin"}}}]
    result = await db.chat_rooms.aggregate(pipeline).to_list(1)
    return {"unread": result[0]["total"] if result else 0}

# ============ CURRENCY ROUTES ============

@api_router.get("/currency/rates")
async def get_exchange_rates():
    rates = await db.exchange_rates.find_one({"base": "USD"}, {"_id": 0})
    if not rates:
        rates = DEFAULT_RATES
    return rates

# ============ REVIEW ROUTES ============

@api_router.post("/reviews")
async def create_review(data: dict):
    review = {
        "id": str(uuid.uuid4()),
        "product_id": data.get("product_id", ""),
        "customer_name": data.get("customer_name", "Anonymous"),
        "rating": min(5, max(1, int(data.get("rating", 5)))),
        "title": data.get("title", ""),
        "text": data.get("text", ""),
        "images": data.get("images", []),
        "approved": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.reviews.insert_one(review)
    return {k: v for k, v in review.items() if k != "_id"}

@api_router.get("/reviews")
async def get_reviews(product_id: Optional[str] = None, limit: int = 50):
    query = {"approved": True}
    if product_id:
        query["product_id"] = product_id
    reviews = await db.reviews.find(query, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    avg_pipeline = [{"$match": query}, {"$group": {"_id": None, "avg": {"$avg": "$rating"}, "count": {"$sum": 1}}}]
    avg_result = await db.reviews.aggregate(avg_pipeline).to_list(1)
    avg_rating = round(avg_result[0]["avg"], 1) if avg_result else 0
    total = avg_result[0]["count"] if avg_result else 0
    return {"reviews": reviews, "avg_rating": avg_rating, "total": total}

@api_router.get("/admin/reviews")
async def get_admin_reviews(user=Depends(get_admin_user)):
    reviews = await db.reviews.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return {"reviews": reviews}

@api_router.put("/admin/reviews/{review_id}")
async def update_review(review_id: str, data: dict, user=Depends(get_admin_user)):
    data.pop("_id", None)
    data.pop("id", None)
    data["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.reviews.update_one({"id": review_id}, {"$set": data})
    return await db.reviews.find_one({"id": review_id}, {"_id": 0})

@api_router.delete("/admin/reviews/{review_id}")
async def delete_review(review_id: str, user=Depends(get_admin_user)):
    await db.reviews.delete_one({"id": review_id})
    return {"status": "deleted"}

# ============ ADMIN ROUTES ============

@api_router.get("/admin/stats")
async def get_admin_stats(user=Depends(get_admin_user)):
    products = await db.products.count_documents({})
    orders = await db.orders.count_documents({})
    revenue_pipeline = [{"$match": {"status": "confirmed"}}, {"$group": {"_id": None, "total": {"$sum": "$total"}}}]
    rev = await db.orders.aggregate(revenue_pipeline).to_list(1)
    revenue = rev[0]["total"] if rev else 0
    active_chats = await db.chat_rooms.count_documents({"status": "active"})
    on_sale = await db.products.count_documents({"sale_active": True})
    reviews_count = await db.reviews.count_documents({})
    return {"products": products, "orders": orders, "revenue": round(revenue, 2), "active_chats": active_chats, "on_sale": on_sale, "reviews": reviews_count}

@api_router.post("/admin/products")
async def create_product(data: ProductCreate, user=Depends(get_admin_user)):
    product = {
        "id": str(uuid.uuid4()),
        **data.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.products.insert_one(product)
    created = await db.products.find_one({"id": product["id"]}, {"_id": 0})
    return created

@api_router.put("/admin/products/{product_id}")
async def update_product(product_id: str, data: dict, user=Depends(get_admin_user)):
    data.pop("_id", None)
    data.pop("id", None)
    data["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.products.update_one({"id": product_id}, {"$set": data})
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(404, "Product not found")
    return product

@api_router.delete("/admin/products/{product_id}")
async def delete_product(product_id: str, user=Depends(get_admin_user)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(404, "Product not found")
    return {"status": "deleted"}

@api_router.put("/admin/products/bulk-update")
async def bulk_update_products(data: BulkUpdateRequest, user=Depends(get_admin_user)):
    updates = {k: v for k, v in data.updates.items() if k not in ["_id", "id"]}
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.products.update_many({"id": {"$in": data.product_ids}}, {"$set": updates})
    return {"modified": result.modified_count}

@api_router.put("/admin/products/bulk-sale")
async def bulk_toggle_sale(data: SaleToggleRequest, user=Depends(get_admin_user)):
    result = await db.products.update_many(
        {"id": {"$in": data.product_ids}},
        {"$set": {"sale_active": data.sale_active, "sale_percent": data.sale_percent, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"modified": result.modified_count}

@api_router.post("/admin/upload-image")
async def upload_image(data: dict, user=Depends(get_admin_user)):
    # Store base64 image in MongoDB
    image_data = data.get("image_data", "")
    filename = data.get("filename", "image.jpg")
    alt_text = data.get("alt_text", "")
    image_doc = {
        "id": str(uuid.uuid4()),
        "data": image_data,
        "filename": filename,
        "alt_text": alt_text,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.images.insert_one(image_doc)
    return {"id": image_doc["id"], "url": f"/api/images/{image_doc['id']}"}

@api_router.get("/images/{image_id}")
async def get_image(image_id: str):
    from fastapi.responses import Response
    img = await db.images.find_one({"id": image_id}, {"_id": 0})
    if not img:
        raise HTTPException(404, "Image not found")
    data = img["data"]
    if "," in data:
        data = data.split(",")[1]
    binary = base64.b64decode(data)
    content_type = "image/jpeg"
    if img.get("filename", "").endswith(".png"):
        content_type = "image/png"
    return Response(content=binary, media_type=content_type)

@api_router.get("/admin/orders")
async def get_admin_orders(user=Depends(get_admin_user), page: int = 1, limit: int = 20):
    total = await db.orders.count_documents({})
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).skip((page-1)*limit).limit(limit).to_list(limit)
    return {"orders": orders, "total": total}

@api_router.put("/admin/orders/{order_id}/status")
async def update_order_status(order_id: str, data: dict, user=Depends(get_admin_user)):
    await db.orders.update_one({"id": order_id}, {"$set": {"status": data.get("status", "confirmed"), "updated_at": datetime.now(timezone.utc).isoformat()}})
    return await db.orders.find_one({"id": order_id}, {"_id": 0})

@api_router.put("/admin/currency/rates")
async def update_exchange_rates(data: dict, user=Depends(get_admin_user)):
    await db.exchange_rates.update_one({"base": "USD"}, {"$set": data}, upsert=True)
    return {"status": "updated"}

# ============ DEFAULT DATA ============

DEFAULT_RATES = {
    "base": "USD",
    "rates": {
        "USD": 1.0, "GBP": 0.79, "EUR": 0.92, "AED": 3.67, "AUD": 1.53,
        "CAD": 1.36, "CHF": 0.88, "JPY": 149.50, "CNY": 7.24, "INR": 83.12,
        "SGD": 1.34, "HKD": 7.82, "SAR": 3.75, "KWD": 0.31, "BHD": 0.38,
        "QAR": 3.64, "NZD": 1.67, "ZAR": 18.50, "MXN": 17.15, "BRL": 4.97
    },
    "symbols": {
        "USD": "$", "GBP": "\u00a3", "EUR": "\u20ac", "AED": "AED ", "AUD": "A$",
        "CAD": "C$", "CHF": "CHF ", "JPY": "\u00a5", "CNY": "\u00a5", "INR": "\u20b9",
        "SGD": "S$", "HKD": "HK$", "SAR": "SAR ", "KWD": "KWD ", "BHD": "BHD ",
        "QAR": "QAR ", "NZD": "NZ$", "ZAR": "R", "MXN": "MX$", "BRL": "R$"
    }
}

SEED_PRODUCTS = [
    {
        "id": str(uuid.uuid4()), "name": "Celestial Diamond Ring", "description": "An exquisite diamond ring featuring a celestial-inspired setting with brilliant-cut stones arranged in a constellation pattern. Each diamond is hand-selected for exceptional clarity and fire.",
        "category": "rings", "base_price": 4299.00,
        "images": [{"url": "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&auto=format", "alt": "Celestial Diamond Ring - brilliant cut diamonds in gold setting"}],
        "variations": [
            {"name": "Material", "options": [{"value": "14K Yellow Gold", "price_modifier": 0.0}, {"value": "18K Yellow Gold", "price_modifier": 500.0}, {"value": "White Gold", "price_modifier": 300.0}, {"value": "Platinum", "price_modifier": 1200.0}]},
            {"name": "Center Stone", "options": [{"value": "0.50 ct Diamond", "price_modifier": 0.0}, {"value": "1.00 ct Diamond", "price_modifier": 2000.0}, {"value": "1.50 ct Diamond", "price_modifier": 4500.0}, {"value": "2.00 ct Diamond", "price_modifier": 8000.0}]}
        ],
        "sale_active": False, "sale_percent": 0, "stock": 12, "featured": True, "alt_text": "Celestial Diamond Ring by Daniel Jubile"
    },
    {
        "id": str(uuid.uuid4()), "name": "Royal Heritage Necklace", "description": "A stunning necklace inspired by royal heritage, featuring cascading diamonds set in an intricate gold chain. This masterpiece embodies timeless elegance.",
        "category": "necklaces", "base_price": 8750.00,
        "images": [{"url": "https://images.unsplash.com/photo-1758995115659-06a6cb5787eb?w=800&auto=format", "alt": "Royal Heritage Necklace - cascading diamonds in gold chain"}],
        "variations": [
            {"name": "Material", "options": [{"value": "18K Yellow Gold", "price_modifier": 0.0}, {"value": "18K Rose Gold", "price_modifier": 200.0}, {"value": "Platinum", "price_modifier": 1500.0}]},
            {"name": "Chain Length", "options": [{"value": "16 inch", "price_modifier": 0.0}, {"value": "18 inch", "price_modifier": 300.0}, {"value": "20 inch", "price_modifier": 600.0}]}
        ],
        "sale_active": True, "sale_percent": 15, "stock": 5, "featured": True, "alt_text": "Royal Heritage Necklace by Daniel Jubile"
    },
    {
        "id": str(uuid.uuid4()), "name": "Monaco Sapphire Ring", "description": "Inspired by the glamour of Monaco, this ring features a vivid blue sapphire surrounded by a halo of brilliant diamonds. A statement piece for the discerning collector.",
        "category": "rings", "base_price": 6200.00,
        "images": [{"url": "https://images.unsplash.com/photo-1740052013969-440dce9ecb18?w=800&auto=format", "alt": "Monaco Sapphire Ring - blue sapphire with diamond halo"}],
        "variations": [
            {"name": "Material", "options": [{"value": "18K White Gold", "price_modifier": 0.0}, {"value": "Platinum", "price_modifier": 1000.0}, {"value": "18K Yellow Gold", "price_modifier": 0.0}]},
            {"name": "Center Stone", "options": [{"value": "1.00 ct Sapphire", "price_modifier": 0.0}, {"value": "1.50 ct Sapphire", "price_modifier": 1800.0}, {"value": "2.00 ct Sapphire", "price_modifier": 3500.0}]}
        ],
        "sale_active": False, "sale_percent": 0, "stock": 8, "featured": True, "alt_text": "Monaco Sapphire Ring by Daniel Jubile"
    },
    {
        "id": str(uuid.uuid4()), "name": "Empress Pearl Earrings", "description": "Timeless elegance meets modern design in these pearl drop earrings. South Sea pearls are paired with diamond accents for a look that transcends seasons.",
        "category": "earrings", "base_price": 3450.00,
        "images": [{"url": "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&auto=format", "alt": "Empress Pearl Earrings - South Sea pearl drops with diamonds"}],
        "variations": [
            {"name": "Material", "options": [{"value": "18K Yellow Gold", "price_modifier": 0.0}, {"value": "18K White Gold", "price_modifier": 100.0}, {"value": "Platinum", "price_modifier": 800.0}]},
            {"name": "Pearl Size", "options": [{"value": "8mm Pearl", "price_modifier": 0.0}, {"value": "10mm Pearl", "price_modifier": 500.0}, {"value": "12mm Pearl", "price_modifier": 1200.0}]}
        ],
        "sale_active": True, "sale_percent": 20, "stock": 15, "featured": False, "alt_text": "Empress Pearl Earrings by Daniel Jubile"
    },
    {
        "id": str(uuid.uuid4()), "name": "Dynasty Gold Bracelet", "description": "A bold statement bracelet featuring interlocking gold links with diamond pavé accents. Inspired by ancient dynasties and crafted for modern royalty.",
        "category": "bracelets", "base_price": 5800.00,
        "images": [{"url": "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&auto=format", "alt": "Dynasty Gold Bracelet - interlocking gold links with diamonds"}],
        "variations": [
            {"name": "Material", "options": [{"value": "18K Yellow Gold", "price_modifier": 0.0}, {"value": "18K Rose Gold", "price_modifier": 200.0}, {"value": "Platinum", "price_modifier": 1500.0}]},
            {"name": "Bracelet Size", "options": [{"value": "Small (6.5 inch)", "price_modifier": 0.0}, {"value": "Medium (7 inch)", "price_modifier": 0.0}, {"value": "Large (7.5 inch)", "price_modifier": 100.0}]}
        ],
        "sale_active": False, "sale_percent": 0, "stock": 10, "featured": True, "alt_text": "Dynasty Gold Bracelet by Daniel Jubile"
    },
    {
        "id": str(uuid.uuid4()), "name": "Victoria Emerald Pendant", "description": "A magnificent emerald pendant suspended from a delicate diamond-studded chain. The vivid green Colombian emerald is set in a vintage-inspired bezel.",
        "category": "necklaces", "base_price": 7500.00,
        "images": [{"url": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&auto=format", "alt": "Victoria Emerald Pendant - Colombian emerald with diamond chain"}],
        "variations": [
            {"name": "Material", "options": [{"value": "18K Yellow Gold", "price_modifier": 0.0}, {"value": "18K White Gold", "price_modifier": 200.0}, {"value": "Platinum", "price_modifier": 1200.0}]},
            {"name": "Center Stone", "options": [{"value": "1.00 ct Emerald", "price_modifier": 0.0}, {"value": "1.50 ct Emerald", "price_modifier": 2200.0}, {"value": "2.00 ct Emerald", "price_modifier": 4800.0}]}
        ],
        "sale_active": True, "sale_percent": 10, "stock": 6, "featured": False, "alt_text": "Victoria Emerald Pendant by Daniel Jubile"
    },
    {
        "id": str(uuid.uuid4()), "name": "Sophia Diamond Studs", "description": "Classic round brilliant diamond studs that epitomize understated luxury. Each stone is certified for exceptional cut, clarity, and color.",
        "category": "earrings", "base_price": 2800.00,
        "images": [{"url": "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=800&auto=format", "alt": "Sophia Diamond Studs - round brilliant cut diamond earrings"}],
        "variations": [
            {"name": "Material", "options": [{"value": "14K White Gold", "price_modifier": 0.0}, {"value": "18K White Gold", "price_modifier": 300.0}, {"value": "Platinum", "price_modifier": 700.0}]},
            {"name": "Total Carat Weight", "options": [{"value": "0.50 ct TW", "price_modifier": 0.0}, {"value": "1.00 ct TW", "price_modifier": 1500.0}, {"value": "1.50 ct TW", "price_modifier": 3200.0}, {"value": "2.00 ct TW", "price_modifier": 5500.0}]}
        ],
        "sale_active": False, "sale_percent": 0, "stock": 20, "featured": True, "alt_text": "Sophia Diamond Studs by Daniel Jubile"
    },
    {
        "id": str(uuid.uuid4()), "name": "Eternity Band", "description": "A continuous circle of perfectly matched diamonds symbolizing eternal love. This full eternity band features a seamless row of brilliance.",
        "category": "rings", "base_price": 3950.00,
        "images": [{"url": "https://images.unsplash.com/photo-1702721024378-18faa83a3b40?w=800&auto=format", "alt": "Eternity Band - full circle diamond ring in gold"}],
        "variations": [
            {"name": "Material", "options": [{"value": "14K Yellow Gold", "price_modifier": 0.0}, {"value": "18K Yellow Gold", "price_modifier": 400.0}, {"value": "18K Rose Gold", "price_modifier": 400.0}, {"value": "Platinum", "price_modifier": 900.0}]},
            {"name": "Total Carat Weight", "options": [{"value": "1.00 ct TW", "price_modifier": 0.0}, {"value": "2.00 ct TW", "price_modifier": 2800.0}, {"value": "3.00 ct TW", "price_modifier": 5500.0}]}
        ],
        "sale_active": False, "sale_percent": 0, "stock": 18, "featured": False, "alt_text": "Eternity Band by Daniel Jubile"
    }
]

# ============ SEED & STARTUP ============

@api_router.post("/admin/seed")
async def seed_data(user=Depends(get_admin_user)):
    count = await db.products.count_documents({})
    if count > 0:
        return {"message": f"Already have {count} products. Skipping seed."}
    for p in SEED_PRODUCTS:
        p["created_at"] = datetime.now(timezone.utc).isoformat()
        await db.products.insert_one(p)
    return {"message": f"Seeded {len(SEED_PRODUCTS)} products"}

@app.on_event("startup")
async def startup():
    # Create admin user if not exists
    admin = await db.users.find_one({"email": "b2greenplaza@gmail.com"})
    if not admin:
        admin_user = {
            "id": str(uuid.uuid4()),
            "email": "b2greenplaza@gmail.com",
            "password_hash": hash_password("DJ992549933"),
            "name": "Daniel Jubile Admin",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_user)
        logger.info("Admin user created")

    # Seed products if empty
    count = await db.products.count_documents({})
    if count == 0:
        for p in SEED_PRODUCTS:
            p["created_at"] = datetime.now(timezone.utc).isoformat()
            await db.products.insert_one(p)
        logger.info(f"Seeded {len(SEED_PRODUCTS)} products")

    # Seed exchange rates
    rates = await db.exchange_rates.find_one({"base": "USD"})
    if not rates:
        await db.exchange_rates.insert_one(DEFAULT_RATES)
        logger.info("Seeded exchange rates")

    # Seed reviews if empty
    review_count = await db.reviews.count_documents({})
    if review_count == 0:
        products = await db.products.find({}, {"_id": 0, "id": 1, "name": 1}).to_list(10)
        seed_reviews = [
            {"id": str(uuid.uuid4()), "product_id": products[0]["id"] if products else "", "customer_name": "Sarah M.", "rating": 5, "title": "Absolutely Breathtaking", "text": "The craftsmanship is beyond anything I've ever seen. My fiance was in tears when she saw this ring. Worth every penny.", "images": [], "approved": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": str(uuid.uuid4()), "product_id": products[1]["id"] if len(products) > 1 else "", "customer_name": "James R.", "rating": 5, "title": "A True Heirloom Piece", "text": "Purchased for our 25th anniversary. The necklace arrived in stunning packaging and the quality speaks for itself. My wife hasn't taken it off since.", "images": [], "approved": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": str(uuid.uuid4()), "product_id": products[2]["id"] if len(products) > 2 else "", "customer_name": "Amira K.", "rating": 5, "title": "Dubai Quality, Personal Touch", "text": "I've bought from Cartier and Bulgari, but Daniel Jubile's handcrafted approach gives each piece a soul. The sapphire ring is magnificent.", "images": [], "approved": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": str(uuid.uuid4()), "product_id": products[3]["id"] if len(products) > 3 else "", "customer_name": "Emily W.", "rating": 5, "title": "Elegant Beyond Words", "text": "These earrings catch the light beautifully. I receive compliments every time I wear them. The pearl quality is exceptional.", "images": [], "approved": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": str(uuid.uuid4()), "product_id": products[4]["id"] if len(products) > 4 else "", "customer_name": "Michael T.", "rating": 5, "title": "Master Craftsman at Work", "text": "You can tell each piece is made by hand with genuine passion. The bracelet is a statement piece that elevates any outfit.", "images": [], "approved": True, "created_at": datetime.now(timezone.utc).isoformat()},
        ]
        for r in seed_reviews:
            await db.reviews.insert_one(r)
        logger.info("Seeded reviews")

    # Create indexes
    await db.products.create_index("id", unique=True)
    await db.products.create_index("category")
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.carts.create_index("id", unique=True)
    await db.orders.create_index("id", unique=True)
    await db.payment_transactions.create_index("session_id", unique=True)
    await db.chat_rooms.create_index("id", unique=True)

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
