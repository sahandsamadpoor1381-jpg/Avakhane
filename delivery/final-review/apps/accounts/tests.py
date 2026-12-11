import json

from django.contrib.auth import get_user_model
from django.test import Client, TestCase


class AccountApiTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)
        self.user = get_user_model().objects.create_user(username="alreadyhere", password="SecurePass123!", email="user@example.com")

    def csrf(self):
        response = self.client.get("/api/auth/csrf/")
        self.assertEqual(response.status_code, 200)
        return {"HTTP_X_CSRFTOKEN": self.client.cookies["csrftoken"].value}

    def test_guest_me_and_csrf_cookie(self):
        self.assertIsNone(self.client.get("/api/auth/me/").json()["user"])
        self.assertTrue(self.csrf())

    def test_login_requires_csrf_token(self):
        self.assertEqual(self.client.post("/api/auth/login/", data=json.dumps({"username": "alreadyhere", "password": "SecurePass123!"}), content_type="application/json").status_code, 403)

    def test_register_creates_account_and_session(self):
        response = self.client.post("/api/auth/register/", {
            "username": "newstudent", "email": "new@example.com", "password": "StrongUniquePass345!",
            "password_confirm": "StrongUniquePass345!",
        }, content_type="application/json", **self.csrf())
        self.assertEqual(response.status_code, 201)
        self.assertEqual(self.client.get("/api/auth/me/").json()["user"]["username"], "newstudent")
        self.assertTrue(get_user_model().objects.filter(username="newstudent").exists())

    def test_register_rejects_duplicate_and_weak_password(self):
        token = self.csrf()
        duplicate = self.client.post("/api/auth/register/", {
            "username": "alreadyhere", "password": "StrongUniquePass345!", "password_confirm": "StrongUniquePass345!",
        }, content_type="application/json", **token)
        self.assertEqual(duplicate.status_code, 400)
        weak = self.client.post("/api/auth/register/", {
            "username": "newstudent", "password": "123", "password_confirm": "123",
        }, content_type="application/json", **token)
        self.assertEqual(weak.status_code, 400)

    def test_login_profile_logout(self):
        token = self.csrf()
        bad = self.client.post("/api/auth/login/", {"username": "alreadyhere", "password": "incorrect"}, content_type="application/json", **token)
        self.assertEqual(bad.status_code, 400)
        good = self.client.post("/api/auth/login/", {"username": "alreadyhere", "password": "SecurePass123!"}, content_type="application/json", **token)
        self.assertEqual(good.status_code, 200)
        # Django rotates CSRF after login.
        token = self.csrf()
        profile = self.client.patch("/api/auth/profile/", {"first_name": "آوا", "last_name": "کاربر"}, content_type="application/json", **token)
        self.assertEqual(profile.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, "آوا")
        exited = self.client.post("/api/auth/logout/", content_type="application/json", **token)
        self.assertEqual(exited.status_code, 200)
        self.assertIsNone(self.client.get("/api/auth/me/").json()["user"])

    def test_profile_requires_login_and_csrf(self):
        self.assertEqual(self.client.patch("/api/auth/profile/", {"first_name": "X"}, content_type="application/json", **self.csrf()).status_code, 403)
        self.client.force_login(self.user)
        self.assertEqual(self.client.patch("/api/auth/profile/", {"first_name": "X"}, content_type="application/json").status_code, 403)
