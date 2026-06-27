import httpx
from app.core.config import settings
from app.core.logger import logger
from app.llm.provider_base import BaseLLMProvider

class OllamaProvider(BaseLLMProvider):
    def __init__(self):
        self.host = settings.OLLAMA_HOST
        self.model = settings.MODEL_NAME

    async def generate(self, prompt: str) -> str:
        url = f"{self.host}/api/generate"
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False
        }
        
        try:
            # High timeout since LLMs can take time to respond
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(url, json=payload)
                response.raise_for_status()
                data = response.json()
                return data.get("response", "")
        except httpx.TimeoutException:
            logger.error(f"Timeout connecting to Ollama at {self.host}")
            raise Exception("LLM Provider Timeout")
        except httpx.RequestError as e:
            logger.error(f"Error communicating with Ollama: {str(e)}")
            raise Exception(f"LLM Provider Connection Error: {str(e)}")
