# Global in-memory dictionary for temporary context storage (simulate Redis)
_SESSION_CONTEXT = {}

class MemoryService:
    def get_history(self, user_id: str = None) -> list:
        """
        Stub for Phase 2. Currently returns an empty list.
        In Phase 3, this will query the database for past interaction context.
        """
        return []

    def set_context(self, user_id: str, text: str):
        """Save an uploaded document to the student's active session."""
        _SESSION_CONTEXT[user_id] = text

    def get_context(self, user_id: str) -> str:
        """Retrieve the student's uploaded document from session memory."""
        if not user_id:
            return ""
        return _SESSION_CONTEXT.get(user_id, "")
