from django.urls import path

from . import views

urlpatterns = [
    path("csrf/", views.csrf_token, name="auth_csrf"),
    path("me/", views.current_user, name="auth_me"),
    path("register/", views.register_user, name="auth_register"),
    path("login/", views.login_user, name="auth_login"),
    path("logout/", views.logout_user, name="auth_logout"),
    path("profile/", views.update_profile, name="auth_profile"),
]
