import hashlib
import hmac
from functools import wraps
from flask import request, abort
from app.config.config_manager import config

def get_secure_hash(string, key):
    """按官方插件协议生成 SHA256(nonce + api_key) 哈希"""
    return hashlib.sha256((string + key).encode()).hexdigest()

def check_auth(headers):
    """验证请求认证信息,与原版保持一致"""
    nonce = headers.get('x-sharenote-nonce', '')
    key = headers.get('x-sharenote-key', '')
    secret_key = config.get('security.secret_api_key')
    if not nonce or not key or not secret_key:
        return False
    api_key = nonce + secret_key

    hash_object = hashlib.sha256(api_key.encode())
    digest = hash_object.hexdigest()
    return hmac.compare_digest(digest, key)

def require_auth(f):
    """装饰器:要求认证"""
    @wraps(f)
    def decorated(*args, **kwargs):
        if not check_auth(request.headers):
            abort(401)
        return f(*args, **kwargs)
    return decorated
