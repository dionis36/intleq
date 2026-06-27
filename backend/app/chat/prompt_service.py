class PromptService:
    def build_prompt(self, question: str, history: list = None, context: str = None) -> str:
        """
        Constructs the final prompt string by combining the system prompt,
        optional context (from RAG), optional conversation history, and the user's question.
        """
        system_prompt = (
            "You are a professional, helpful University AI Assistant. "
            "You MUST strictly format your responses using rich Markdown. "
            "Always use bullet points (-) for any lists, use bold text (**bold**) for key terms and emphasis, "
            "and break your answers into highly readable, short paragraphs. Never output raw, unformatted text."
        )
        
        final_prompt = f"System: {system_prompt}\n\n"
        
        if context:
            final_prompt += f"Context Documents:\n{context}\n\n"
            
        if history and len(history) > 0:
            final_prompt += "Conversation History:\n"
            for msg in history:
                role = "User" if msg.get("role") == "user" else "Assistant"
                final_prompt += f"{role}: {msg.get('content', '')}\n"
            final_prompt += "\n"
            
        final_prompt += f"User: {question}\nAssistant:"
        
        return final_prompt
