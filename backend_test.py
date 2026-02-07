#!/usr/bin/env python3

import requests
import sys
import json
import time
from datetime import datetime

class DanielJubileAPITester:
    def __init__(self, base_url="https://burgundy-brilliance.preview.emergentagent.com"):
        self.base_url = base_url.rstrip("/")
        self.api_base = f"{self.base_url}/api"
        self.token = None
        self.cart_id = f"test_cart_{int(time.time())}"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        
    def log(self, message, status="INFO"):
        print(f"[{status}] {message}")
    
    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_base}{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        self.log(f"Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.log(f"✅ PASSED - {name} - Status: {response.status_code}", "PASS")
            else:
                self.log(f"❌ FAILED - {name} - Expected {expected_status}, got {response.status_code}", "FAIL")
                try:
                    error_body = response.json()
                    self.log(f"Error response: {error_body}", "ERROR")
                except:
                    self.log(f"Error response body: {response.text[:200]}", "ERROR")
                self.failed_tests.append({
                    "name": name,
                    "endpoint": endpoint,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "method": method
                })

            try:
                return success, response.json() if response.text else {}
            except:
                return success, {"raw_response": response.text}

        except requests.exceptions.RequestException as e:
            self.log(f"❌ FAILED - {name} - Network Error: {str(e)}", "FAIL")
            self.failed_tests.append({
                "name": name,
                "endpoint": endpoint,
                "error": str(e),
                "method": method
            })
            return False, {}

    def test_admin_login(self):
        """Test admin login with provided credentials"""
        self.log("=== Testing Admin Authentication ===")
        
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "/auth/login",
            200,
            data={"email": "b2greenplaza@gmail.com", "password": "DJ992549933"}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.log(f"✅ Admin login successful, token obtained", "SUCCESS")
            return True
        else:
            self.log(f"❌ Admin login failed - no token received", "FAIL")
            return False

    def test_products_api(self):
        """Test product-related endpoints"""
        self.log("=== Testing Products API ===")
        
        # Test get all products
        success, response = self.run_test(
            "Get Products",
            "GET", 
            "/products",
            200
        )
        
        products = response.get('products', [])
        if success and len(products) > 0:
            self.log(f"✅ Found {len(products)} products", "SUCCESS")
            
            # Test get specific product
            first_product = products[0]
            product_id = first_product.get('id')
            
            if product_id:
                success, product_detail = self.run_test(
                    "Get Product Detail",
                    "GET",
                    f"/products/{product_id}",
                    200
                )
                
                if success and product_detail.get('id') == product_id:
                    self.log(f"✅ Product detail retrieval successful", "SUCCESS")
                else:
                    self.log(f"❌ Product detail retrieval failed", "FAIL")
        else:
            self.log(f"❌ No products found or API failed", "FAIL")
            
        # Test product filtering
        self.run_test("Get Rings", "GET", "/products?category=rings", 200)
        self.run_test("Get Featured Products", "GET", "/products?featured=true", 200)
        self.run_test("Get Products on Sale", "GET", "/products?on_sale=true", 200)
        
        # Test categories
        self.run_test("Get Categories", "GET", "/categories", 200)

    def test_cart_api(self):
        """Test cart functionality"""
        self.log("=== Testing Cart API ===")
        
        # Get empty cart first
        success, cart = self.run_test(
            "Get Empty Cart",
            "GET",
            f"/cart/{self.cart_id}",
            200
        )
        
        if success:
            self.log(f"✅ Empty cart retrieved successfully", "SUCCESS")
            
            # Get products to add to cart
            success, response = self.run_test("Get Products for Cart Test", "GET", "/products?limit=1", 200)
            
            if success and response.get('products'):
                product = response['products'][0]
                product_id = product.get('id')
                
                # Add product to cart
                success, cart = self.run_test(
                    "Add to Cart",
                    "POST",
                    f"/cart/add?cart_id={self.cart_id}",
                    200,
                    data={
                        "product_id": product_id,
                        "quantity": 2,
                        "selected_variations": {}
                    }
                )
                
                if success and len(cart.get('items', [])) > 0:
                    self.log(f"✅ Product added to cart successfully", "SUCCESS")
                    
                    # Test cart update
                    item = cart['items'][0]
                    item_id = item.get('item_id')
                    
                    if item_id:
                        success, updated_cart = self.run_test(
                            "Update Cart Item",
                            "PUT",
                            f"/cart/update?cart_id={self.cart_id}",
                            200,
                            data={"item_id": item_id, "quantity": 3}
                        )
                        
                        if success:
                            self.log(f"✅ Cart item updated successfully", "SUCCESS")
                        
                        # Test cart item removal
                        success, final_cart = self.run_test(
                            "Remove Cart Item",
                            "DELETE",
                            f"/cart/remove/{item_id}?cart_id={self.cart_id}",
                            200
                        )
                        
                        if success:
                            self.log(f"✅ Cart item removed successfully", "SUCCESS")
                else:
                    self.log(f"❌ Failed to add product to cart", "FAIL")
            else:
                self.log(f"❌ No products available for cart testing", "FAIL")
        else:
            self.log(f"❌ Failed to get empty cart", "FAIL")

    def test_currency_api(self):
        """Test currency conversion API"""
        self.log("=== Testing Currency API ===")
        
        success, response = self.run_test(
            "Get Exchange Rates",
            "GET",
            "/currency/rates",
            200
        )
        
        if success and response.get('rates'):
            rates = response['rates']
            self.log(f"✅ Currency rates retrieved - {len(rates)} currencies available", "SUCCESS")
        else:
            self.log(f"❌ Failed to get currency rates", "FAIL")

    def test_chat_api(self):
        """Test chat functionality"""
        self.log("=== Testing Chat API ===")
        
        # Start a chat
        success, response = self.run_test(
            "Start Chat",
            "POST",
            "/chat/start",
            200,
            data={
                "sender_name": "Test Customer",
                "sender_email": "test@example.com",
                "message": "Hello, I need help with a product",
                "sender_type": "customer"
            }
        )
        
        if success and response.get('room_id'):
            room_id = response['room_id']
            self.log(f"✅ Chat started successfully - Room ID: {room_id}", "SUCCESS")
            
            # Send another message
            success, send_response = self.run_test(
                "Send Chat Message",
                "POST",
                "/chat/send",
                200,
                data={
                    "room_id": room_id,
                    "sender_name": "Test Customer",
                    "message": "Can you help me with pricing?",
                    "sender_type": "customer"
                }
            )
            
            if success:
                self.log(f"✅ Chat message sent successfully", "SUCCESS")
                
                # Get messages
                success, messages_response = self.run_test(
                    "Get Chat Messages",
                    "GET",
                    f"/chat/messages/{room_id}",
                    200
                )
                
                if success and messages_response.get('messages'):
                    messages = messages_response['messages']
                    self.log(f"✅ Chat messages retrieved - {len(messages)} messages", "SUCCESS")
                else:
                    self.log(f"❌ Failed to retrieve chat messages", "FAIL")
        else:
            self.log(f"❌ Failed to start chat", "FAIL")
        
        # Test unread count
        self.run_test("Get Unread Count", "GET", "/chat/unread-count", 200)

    def test_admin_stats(self):
        """Test admin stats endpoint (requires authentication)"""
        if not self.token:
            self.log("❌ No admin token available for stats test", "FAIL")
            return
            
        self.log("=== Testing Admin Stats ===")
        
        success, response = self.run_test(
            "Get Admin Stats",
            "GET",
            "/admin/stats",
            200
        )
        
        if success:
            stats = response
            expected_keys = ['products', 'orders', 'revenue', 'active_chats', 'on_sale']
            missing_keys = [key for key in expected_keys if key not in stats]
            
            if not missing_keys:
                self.log(f"✅ Admin stats retrieved successfully", "SUCCESS")
                self.log(f"Stats: Products: {stats['products']}, Orders: {stats['orders']}, Revenue: ${stats['revenue']}", "INFO")
            else:
                self.log(f"❌ Admin stats missing keys: {missing_keys}", "FAIL")
        else:
            self.log(f"❌ Failed to retrieve admin stats", "FAIL")

    def test_stripe_checkout(self):
        """Test Stripe checkout session creation"""
        self.log("=== Testing Stripe Checkout ===")
        
        # First add items to cart for checkout
        success, response = self.run_test("Get Products for Checkout", "GET", "/products?limit=1", 200)
        
        if success and response.get('products'):
            product = response['products'][0]
            product_id = product.get('id')
            
            # Add to cart
            success, cart = self.run_test(
                "Add Item for Checkout",
                "POST",
                f"/cart/add?cart_id={self.cart_id}_checkout",
                200,
                data={"product_id": product_id, "quantity": 1, "selected_variations": {}}
            )
            
            if success and cart.get('items'):
                # Create checkout session
                success, checkout_response = self.run_test(
                    "Create Checkout Session",
                    "POST",
                    "/checkout/create-session",
                    200,
                    data={
                        "origin_url": self.base_url,
                        "cart_id": f"{self.cart_id}_checkout",
                        "shipping_info": {}
                    }
                )
                
                if success and checkout_response.get('url'):
                    self.log(f"✅ Stripe checkout session created successfully", "SUCCESS")
                    session_id = checkout_response.get('session_id')
                    
                    if session_id:
                        # Test checkout status
                        success, status_response = self.run_test(
                            "Get Checkout Status",
                            "GET",
                            f"/checkout/status/{session_id}",
                            200
                        )
                        
                        if success:
                            self.log(f"✅ Checkout status retrieved successfully", "SUCCESS")
                else:
                    self.log(f"❌ Failed to create checkout session", "FAIL")
            else:
                self.log(f"❌ Failed to add items to cart for checkout", "FAIL")
        else:
            self.log(f"❌ No products available for checkout test", "FAIL")

    def test_reviews_api(self):
        """Test review system endpoints"""
        self.log("=== Testing Reviews API ===")
        
        # Get existing reviews
        success, response = self.run_test(
            "Get All Reviews",
            "GET",
            "/reviews",
            200
        )
        
        if success:
            reviews = response.get('reviews', [])
            avg_rating = response.get('avg_rating', 0)
            total = response.get('total', 0)
            self.log(f"✅ Found {len(reviews)} reviews (avg: {avg_rating}, total: {total})", "SUCCESS")
        
        # Get products to test review creation
        success, products_response = self.run_test("Get Products for Review Test", "GET", "/products?limit=1", 200)
        
        if success and products_response.get('products'):
            product = products_response['products'][0]
            product_id = product.get('id')
            
            # Create a new review
            test_review = {
                "product_id": product_id,
                "customer_name": "Test Customer API",
                "rating": 5,
                "title": "Excellent Product Test",
                "text": "This is a test review created via API testing. Product quality is amazing!"
            }
            
            success, created_review = self.run_test(
                "Create Review",
                "POST",
                "/reviews",
                200,
                data=test_review
            )
            
            if success and created_review.get('id'):
                review_id = created_review['id']
                self.log(f"✅ Review created successfully - ID: {review_id}", "SUCCESS")
                
                # Test product-specific reviews
                success, product_reviews = self.run_test(
                    "Get Product Reviews",
                    "GET",
                    f"/reviews?product_id={product_id}",
                    200
                )
                
                if success:
                    product_review_list = product_reviews.get('reviews', [])
                    self.log(f"✅ Found {len(product_review_list)} reviews for product", "SUCCESS")
            else:
                self.log(f"❌ Failed to create review", "FAIL")
        else:
            self.log(f"❌ No products available for review testing", "FAIL")

    def test_admin_reviews_management(self):
        """Test admin review management endpoints"""
        if not self.token:
            self.log("❌ No admin token available for review management test", "FAIL")
            return
            
        self.log("=== Testing Admin Reviews Management ===")
        
        # Get admin reviews list
        success, response = self.run_test(
            "Get Admin Reviews",
            "GET",
            "/admin/reviews",
            200
        )
        
        if success:
            reviews = response.get('reviews', [])
            self.log(f"✅ Admin reviews retrieved - {len(reviews)} reviews", "SUCCESS")
            
            if reviews:
                # Test updating a review
                review_id = reviews[0]['id']
                update_data = {
                    "approved": True,
                    "text": "Updated review text for testing"
                }
                
                success, updated_review = self.run_test(
                    "Update Review",
                    "PUT",
                    f"/admin/reviews/{review_id}",
                    200,
                    data=update_data
                )
                
                if success:
                    self.log(f"✅ Review updated successfully", "SUCCESS")
                else:
                    self.log(f"❌ Failed to update review", "FAIL")
        else:
            self.log(f"❌ Failed to retrieve admin reviews", "FAIL")

    def test_admin_product_management(self):
        """Test admin product CRUD operations"""
        if not self.token:
            self.log("❌ No admin token available for product management test", "FAIL")
            return
            
        self.log("=== Testing Admin Product Management ===")
        
        # Create a test product
        test_product = {
            "name": "Test Jewelry Item",
            "description": "A test item for API testing",
            "category": "rings",
            "base_price": 299.99,
            "stock": 5,
            "featured": False,
            "images": [],
            "variations": []
        }
        
        success, created_product = self.run_test(
            "Create Product",
            "POST",
            "/admin/products",
            200,
            data=test_product
        )
        
        if success and created_product.get('id'):
            product_id = created_product['id']
            self.log(f"✅ Product created successfully - ID: {product_id}", "SUCCESS")
            
            # Update the product
            update_data = {"name": "Updated Test Item", "base_price": 399.99}
            success, updated_product = self.run_test(
                "Update Product",
                "PUT",
                f"/admin/products/{product_id}",
                200,
                data=update_data
            )
            
            if success:
                self.log(f"✅ Product updated successfully", "SUCCESS")
                
                # Test bulk update
                success, bulk_response = self.run_test(
                    "Bulk Update Products",
                    "PUT",
                    "/admin/products/bulk-update",
                    200,
                    data={
                        "product_ids": [product_id],
                        "updates": {"stock": 10, "featured": True}
                    }
                )
                
                if success:
                    self.log(f"✅ Bulk product update successful", "SUCCESS")
                
                # Test bulk update before deletion
                success, bulk_response = self.run_test(
                    "Bulk Update Products",
                    "PUT",
                    "/admin/products/bulk-update",
                    200,
                    data={
                        "product_ids": [product_id],
                        "updates": {"stock": 10, "featured": True}
                    }
                )
                
                if success:
                    self.log(f"✅ Bulk product update successful", "SUCCESS")
                
                # Delete the test product after bulk update
                success, delete_response = self.run_test(
                    "Delete Product",
                    "DELETE",
                    f"/admin/products/{product_id}",
                    200
                )

    def run_all_tests(self):
        """Run all API tests"""
        self.log("🚀 Starting Daniel Jubile API Tests")
        self.log(f"Testing backend at: {self.base_url}")
        
        start_time = time.time()
        
        # Test authentication first
        admin_login_success = self.test_admin_login()
        
        # Run all API tests
        self.test_products_api()
        self.test_cart_api()
        self.test_currency_api()
        self.test_chat_api()
        self.test_reviews_api()
        
        if admin_login_success:
            self.test_admin_stats()
            self.test_admin_product_management()
            self.test_admin_reviews_management()
            
        self.test_stripe_checkout()
        
        end_time = time.time()
        duration = end_time - start_time
        
        # Print results
        self.log("\n" + "="*60)
        self.log("🏁 TEST RESULTS SUMMARY")
        self.log("="*60)
        self.log(f"Tests run: {self.tests_run}")
        self.log(f"Tests passed: {self.tests_passed}")
        self.log(f"Tests failed: {len(self.failed_tests)}")
        self.log(f"Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        self.log(f"Duration: {duration:.2f} seconds")
        
        if self.failed_tests:
            self.log("\n❌ FAILED TESTS:")
            for test in self.failed_tests:
                error_msg = test.get('error', f"{test.get('method')} {test.get('endpoint')} expected {test.get('expected')} got {test.get('actual')}")
                self.log(f"  - {test['name']}: {error_msg}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = DanielJubileAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())