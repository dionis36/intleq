import httpx
from app.core.config import settings

class EmbeddingsService:
    def __init__(self):
        self.host = settings.OLLAMA_HOST
        self.model = "nomic-embed-text"

    async def get_embedding(self, text: str) -> list[float]:
        """
        Takes a raw string, sends it to Ollama, and returns a high-dimensional vector.
        """
        url = f"{self.host}/api/embeddings"
        payload = {
            "model": self.model,
            "prompt": text
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json=payload, timeout=60.0)
            response.raise_for_status()
            data = response.json()
            return data.get("embedding", [])
