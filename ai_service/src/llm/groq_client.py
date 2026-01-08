import os
from groq import Groq

_client = None

def get_client():
    global _client
    if _client is None:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            print("Warning: GROQ_API_KEY not set. LLM features may fail.")
            return None
        _client = Groq(api_key=api_key)
    return _client

def groq_generate(prompt: str) -> str:
    client = get_client()
    if not client:
        return "Error: LLM client not initialized."
        
    response = client.chat.completions.create(
        model=os.getenv("LLM_MODEL", "llama3-8b-8192"),
        messages=[
            {"role": "user", "content": prompt}
        ],
        temperature=0.7,
        max_tokens=512
    )
    return response.choices[0].message.content
