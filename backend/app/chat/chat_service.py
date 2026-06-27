from sqlalchemy.ext.asyncio import AsyncSession
from app.llm.provider_base import BaseLLMProvider
from app.chat.prompt_service import PromptService
from app.chat.memory_service import MemoryService
from app.rag.retrieve_service import RetrieveService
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
        self.retrieve_service = RetrieveService(self.db)

    async def generate_reply(self, question: str, user_id: str = None) -> dict:
        """
        The core orchestration flow.
        """
        # 1. Get History (Currently a stub)
        history = self.memory_service.get_history(user_id)

        # 2. RAG Semantic Search
        rag_context = await self.retrieve_service.search(question)

        # 3. Merge RAG context with user's uploaded personal document
        personal_context = self.memory_service.get_context(user_id) if user_id else ""
        
        combined_context = rag_context
        if personal_context:
            combined_context += f"\n\n---\n[Student's Uploaded Document]:\n{personal_context}"

        # 4. Build Prompt with Combined Context
        final_prompt = self.prompt_service.build_prompt(question=question, history=history, context=combined_context)

        try:
            # 5. Call LLM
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
