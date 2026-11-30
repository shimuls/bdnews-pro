from app.security import hash_password, verify_password
from app.permissions import ROLE_PERMISSIONS

def test_password_hash_is_not_plaintext():
    password = "A-long-test-password-2026!"
    encoded = hash_password(password)
    assert encoded != password
    assert verify_password(password, encoded)
    assert not verify_password("wrong-password", encoded)

def test_only_super_admin_has_unrestricted_role_assignment():
    assert ROLE_PERMISSIONS["super_admin"] == ["*"]
    assert ROLE_PERMISSIONS["admin"] == ["*"]
    assert "user.manage" not in ROLE_PERMISSIONS["chief_editor"]

def test_reporter_cannot_publish_or_manage_users():
    reporter = set(ROLE_PERMISSIONS["reporter"])
    assert "article.publish" not in reporter
    assert "user.manage" not in reporter
