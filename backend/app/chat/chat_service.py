from sqlalchemy.ext.asyncio import AsyncSession
from app.llm.provider_base import BaseLLMProvider
from app.chat.prompt_service import PromptService
from app.chat.memory_service import MemoryService
from app.models.interaction import InteractionLog
from app.core.logger import logger

class ChatService:
    def __init__(
        self,
        db_session: AsyncSession,
        llm_provider: BaseLLMProvider,
        prompt_service: PromptService,
        memory_service: MemoryService
    ):
        self.db = db_session
        self.llm = llm_provider
        self.prompt_service = prompt_service
        self.memory_service = memory_service

    async def generate_reply(self, question: str) -> dict:
        """
        The core orchestration flow.
        """
        # 1. Get History (Currently a stub)
        history = self.memory_service.get_history()

        # 2. Build Prompt
        final_prompt = self.prompt_service.build_prompt(question=question, history=history)

        try:
            # 3. Call LLM
            answer = await self.llm.generate(final_prompt)
            error = None
        except Exception as e:
            answer = "I'm sorry, I am currently unable to process your request."
            error = str(e)

        # 4. Database Sync
        interaction = InteractionLog(
            question=question,
            answer=answer,
            error=error
        )
        self.db.add(interaction)
        await self.db.commit()
        await self.db.refresh(interaction)

        # 5. File Logging (Task 8 Compliance)
        log_msg = f"Interaction Log - ID: {interaction.id} | Q: {question} | A: {answer}"
        if error:
            log_msg += f" | ERROR: {error}"
            
        logger.info(log_msg)

        # Bubble up the error to the API layer so it can return a 503 instead of 200
        if error:
            raise Exception(error)

        # 6. Return standard response
        return {
            "answer": answer,
            "log_id": interaction.id
        }
