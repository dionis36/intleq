import sys
import os
import pytest

# Ensure backend root is in PYTHONPATH so we can import 'main' and 'app' modules
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from main import app

# Initialize the TestClient with our FastAPI app
client = TestClient(app)

def test_health_endpoint():
    """Verify the /health endpoint is operational."""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "project" in data
    print("\n✅ Health Check: Passed")

def test_ask_empty_question_fails():
    """Verify that an empty question payload is rejected with a 400 Bad Request."""
    response = client.post("/api/ask", json={"question": "   "})
    assert response.status_code == 400
    data = response.json()
    assert data["detail"] == "Question cannot be empty."
    print("✅ Empty Question Boundary Test: Passed")

def test_ask_valid_question_succeeds():
    """
    Verify the /api/ask pipeline works.
    This is an integration test: it will hit the local Ollama instance and SQLite DB.
    """
    payload = {"question": "What are the rules for university ICT support?"}
    response = client.post("/api/ask", json=payload)
    
    # We accept 200 (Success) or 503 (If the user hasn't started Ollama yet)
    assert response.status_code in [200, 503]
    
    if response.status_code == 200:
        data = response.json()
        assert "answer" in data
        assert "log_id" in data
        assert len(data["answer"]) > 0
        print(f"✅ LLM Integration Pipeline: Passed | Response Time: {response.elapsed.total_seconds()}s")
    else:
        print(f"⚠️ LLM Integration Pipeline: Skipped (Ollama returned 503 Service Unavailable)")
