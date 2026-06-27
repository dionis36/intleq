from app.core.config import settings
from app.llm.provider_base import BaseLLMProvider
from app.llm.ollama_provider import OllamaProvider

def get_llm_provider() -> BaseLLMProvider:
    """
    Factory function to return the correct LLM provider based on configuration.
    """
    provider_name = settings.MODEL_PROVIDER.lower()
    
    if provider_name == "ollama":
        return OllamaProvider()
    
    # Future extensibility:
    # elif provider_name == "openai":
    #     from app.llm.openai_provider import OpenAIProvider
    #     return OpenAIProvider()
        
    else:
        raise ValueError(f"Unsupported MODEL_PROVIDER: {provider_name}")
