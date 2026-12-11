import hashlib
import json

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.cache import cache
from django.db import IntegrityError, transaction
from django.http import JsonResponse
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods, require_POST
from django.core.validators import validate_email

User = get_user_model()


def user_payload(user):
    return {
        "id": user.pk,
        "username": user.username,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "is_staff": user.is_staff,
    }


def read_json(request):
    if request.content_type != "application/json":
        return None
    if len(request.body) > 16 * 1024:
        return None
    try:
        value = json.loads(request.body)
    except (ValueError, UnicodeDecodeError):
        return None
    return value if isinstance(value, dict) else None


def fail(message, status=400, errors=None):
    result = {"detail": message}
    if errors:
        result["errors"] = errors
    return JsonResponse(result, status=status)


@require_GET
@ensure_csrf_cookie
@never_cache
def csrf_token(request):
    # Django's CSRF middleware sets the cookie; don't expose the token in JSON.
    return JsonResponse({"detail": "CSRF cookie is ready."})


@require_GET
@never_cache
def current_user(request):
    return JsonResponse({"user": user_payload(request.user) if request.user.is_authenticated else None})


@require_POST
@csrf_protect
def register_user(request):
    data = read_json(request)
    if data is None:
        return fail("درخواست باید JSON معتبر باشد.")

    username = data.get("username", "")
    password = data.get("password", "")
    password_confirm = data.get("password_confirm", "")
    email = data.get("email", "")
    if not all(isinstance(x, str) for x in (username, password, password_confirm, email)):
        return fail("مقادیر فرم معتبر نیستند.")
    username, email = username.strip(), email.strip()

    if len(username) < 3 or len(username) > 150 or not username.isascii() or not all(ch.isalnum() or ch in "_-." for ch in username):
        return fail("نام کاربری باید ۳ تا ۱۵۰ حرف انگلیسی، عدد یا _-. باشد.", errors={"username": ["نام کاربری نامعتبر است."]})
    if User.objects.filter(username__iexact=username).exists():
        return fail("این نام کاربری قبلاً ثبت شده است.", errors={"username": ["تکراری است."]})
    if email:
        try:
            validate_email(email)
        except ValidationError:
            return fail("ایمیل معتبر نیست.", errors={"email": ["ایمیل معتبر نیست."]})
        if len(email) > 254:
            return fail("ایمیل بیش از حد طولانی است.")
    if password != password_confirm:
        return fail("تکرار رمز عبور مطابقت ندارد.", errors={"password_confirm": ["عدم تطابق رمز عبور."]})

    candidate = User(username=username, email=email)
    try:
        validate_password(password, user=candidate)
    except ValidationError as exc:
        return fail("رمز عبور شرایط لازم را ندارد.", errors={"password": exc.messages})

    try:
        with transaction.atomic():
            user = User.objects.create_user(username=username, password=password, email=email)
    except IntegrityError:
        return fail("این نام کاربری قبلاً ثبت شده است.", errors={"username": ["تکراری است."]})
    login(request, user)
    return JsonResponse({"user": user_payload(user)}, status=201)


@require_POST
@csrf_protect
def login_user(request):
    data = read_json(request)
    if data is None:
        return fail("درخواست باید JSON معتبر باشد.")
    username, password = data.get("username"), data.get("password")
    if not isinstance(username, str) or not isinstance(password, str):
        return fail("نام کاربری و رمز عبور الزامی هستند.")
    if len(username) > 150 or len(password) > 4096:
        return fail("اطلاعات ورود نامعتبر است.")
    # Limited development-demo throttle; shared cache needed for multi-process deployment.
    key_material = f"{request.META.get('REMOTE_ADDR', '')}|{username.strip().casefold()}"
    attempts_key = "avakhane-login:" + hashlib.sha256(key_material.encode("utf-8")).hexdigest()
    if cache.get(attempts_key, 0) >= 5:
        return fail("تلاش‌های ورود بیش از حد است. ۱۵ دقیقه دیگر امتحان کنید.", status=429)
    user = authenticate(request, username=username.strip(), password=password)
    if user is None:
        if not cache.add(attempts_key, 1, timeout=15 * 60):
            try:
                cache.incr(attempts_key)
            except ValueError:
                cache.set(attempts_key, 1, timeout=15 * 60)
        return fail("نام کاربری یا رمز عبور اشتباه است.", status=400)
    cache.delete(attempts_key)
    login(request, user)
    return JsonResponse({"user": user_payload(user)})


@require_POST
@csrf_protect
def logout_user(request):
    logout(request)
    return JsonResponse({"detail": "خروج انجام شد."})


@require_http_methods(["PATCH"])
@csrf_protect
def update_profile(request):
    if not request.user.is_authenticated:
        return fail("ابتدا وارد حساب کاربری شوید.", status=403)
    data = read_json(request)
    if data is None:
        return fail("درخواست باید JSON معتبر باشد.")
    if any(name not in {"first_name", "last_name", "email"} for name in data):
        return fail("فیلد غیرمجاز در اطلاعات پروفایل.")
    user = request.user
    for name, limit in (("first_name", 150), ("last_name", 150), ("email", 254)):
        if name not in data:
            continue
        value = data[name]
        if not isinstance(value, str) or len(value.strip()) > limit:
            return fail("مقدار فیلد پروفایل نامعتبر است.", errors={name: ["مقدار معتبر نیست."]})
        value = value.strip()
        if name == "email" and value:
            try:
                validate_email(value)
            except ValidationError:
                return fail("ایمیل معتبر نیست.", errors={"email": ["ایمیل معتبر نیست."]})
        setattr(user, name, value)
    user.save(update_fields=["first_name", "last_name", "email"])
    return JsonResponse({"user": user_payload(user)})
