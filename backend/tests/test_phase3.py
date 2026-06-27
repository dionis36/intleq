import sys
import os
import io
import pytest

# Ensure backend root is in PYTHONPATH
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from main import app

def test_auth_registration_and_login():
    """Test the complete auth loop: Register -> Get JWT -> Login -> Get JWT"""
    with TestClient(app) as client:
        email = "teststudent1@university.edu"
        password = "securepassword123"

        # 1. Register
        reg_response = client.post("/api/auth/register", json={
        "email": email,
        "password": password
    })
    
    # Allow 200 (created) or 400 (already exists from a previous run)
    assert reg_response.status_code in [200, 400]
    
    # 2. Login (Requires OAuth2 form data: username and password)
    login_response = client.post("/api/auth/login", data={
        "username": email,
        "password": password
    })
    assert login_response.status_code == 200
    data = login_response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    
    print("\n✅ JWT Authentication & Registration: Passed")
    return data["access_token"]

def test_unauthorized_route_rejection():
    """Test that a protected route returns 401 when no token is provided."""
    with TestClient(app) as client:
        fake_file = io.BytesIO(b"Hello World")
        files = {"file": ("test.txt", fake_file, "text/plain")}
        
        response = client.post("/api/uploads/document", files=files)
    
    assert response.status_code == 401
    assert response.json()["detail"] == "Not authenticated"
    print("✅ Unauthorized Route Rejection: Passed")

def test_upload_max_chars_sieve_rejection():
    """
    Test the MAX_UPLOAD_CHARS boundary logic.
    A file exceeding the limit should trigger an HTTP 400 validation error
    to protect the LLM context window from crashing.
    """
    token = test_auth_registration_and_login()
    headers = {"Authorization": f"Bearer {token}"}
    
    with TestClient(app) as client:
        # Create an artificially massive file (15,000 characters)
        massive_content = b"A" * 15000
        fake_file = io.BytesIO(massive_content)
        files = {"file": ("massive.txt", fake_file, "text/plain")}
        
        response = client.post("/api/uploads/document", headers=headers, files=files)
    
    # The ParserService should intercept this and raise a 400 Bad Request
    assert response.status_code == 400
    
    data = response.json()
    assert "detail" in data
    print(f"✅ Context Sieve Triggered Successfully: {data['detail']}")
