# src/llm_service.py (V5)
from __future__ import annotations

import json
import os
import re
from typing import Any, Dict, Generator, Optional
from src.llm.client import generate_text
from src.llm.groq_client import get_client
import requests

from src.facts_layer import clean_text


def _try_parse_json(s: str) -> Optional[Dict[str, Any]]:
    s = clean_text(s)
    if not s:
        return None
    # strip code fences
    s = re.sub(r"^```(?:json)?\s*", "", s)
    s = re.sub(r"\s*```$", "", s)
    # find first {...}
    m = re.search(r"\{.*\}", s, flags=re.S)
    if m:
        s = m.group(0)
    try:
        obj = json.loads(s)
        if isinstance(obj, dict):
            return obj
    except Exception:
        return None
    return None


class LLMService:
    """
    Groq chat wrapper.
    - ask(): returns text
    - ask_json(): returns dict (best-effort repair)
    - ask_stream(): yields tokens (SSE-ready)
    """

    def __init__(self):
        self.client = get_client()
        self.model = os.getenv("LLM_MODEL", "llama3-8b-8192")
        self.enabled = str(os.getenv("LLM_ENABLED", "true")).lower() == "true"

        # generation tuning
        self.temperature = float(os.getenv("LLM_TEMPERATURE", "0.7"))
        self.max_tokens = int(os.getenv("LLM_MAX_TOKENS", "1024"))

    def ask(self, prompt: str, question: str = "", user_text: str = "") -> str:
        prompt = clean_text(prompt)
        question = clean_text(question) or clean_text(user_text)

        if not self.enabled:
            return "LLM disabled."

        messages = []
        if prompt:
            messages.append({"role": "system", "content": prompt})
        if question:
            messages.append({"role": "user", "content": question})

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=self.temperature,
                max_tokens=self.max_tokens,
            )
            content = response.choices[0].message.content
            return clean_text(content) if content else ""
        except Exception as e:
            return f"Error: {str(e)}"

    def ask_stream(self, prompt: str, question: str = "", user_text: str = "") -> Generator[str, None, None]:
        prompt = clean_text(prompt)
        question = clean_text(question) or clean_text(user_text)

        if not self.enabled:
            yield "LLM disabled."
            return

        messages = []
        if prompt:
            messages.append({"role": "system", "content": prompt})
        if question:
            messages.append({"role": "user", "content": question})

        try:
            stream = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=self.temperature,
                max_tokens=self.max_tokens,
                stream=True,
            )
            
            for chunk in stream:
                if chunk.choices[0].delta.content is not None:
                    yield chunk.choices[0].delta.content
        except Exception as e:
            yield f"Error: {str(e)}"

    def ask_json(
        self,
        prompt: str,
        question: str = "",
        user_text: str = "",
        schema_hint: str = "",
        max_repair: int = 1,
    ) -> Dict[str, Any]:
        """
        Best-effort JSON mode:
        1) Ask model to output JSON
        2) If parse fails, do 1 repair pass: ask model to FIX JSON
        """
        schema_hint = clean_text(schema_hint)
        base_prompt = clean_text(prompt)

        json_prompt = base_prompt
        if schema_hint:
            json_prompt += "\n\nOUTPUT JSON SCHEMA:\n" + schema_hint
        json_prompt += "\n\nIMPORTANT: Output ONLY valid JSON. No markdown."

        txt = self.ask(json_prompt, question=question, user_text=user_text)
        obj = _try_parse_json(txt)
        if obj is not None:
            return obj

        # repair pass
        for _ in range(max(0, int(max_repair))):
            fix_prompt = (
                "You are a JSON repair tool. Return ONLY valid JSON.\n"
                "Given the schema and the invalid JSON, output a corrected JSON that matches the schema.\n\n"
                f"SCHEMA:\n{schema_hint}\n\nINVALID_JSON:\n{txt}"
            )
            fixed = self.ask(fix_prompt, question="Fix JSON")
            obj = _try_parse_json(fixed)
            if obj is not None:
                return obj

        # fallback
        return {"raw": txt, "parse_error": True}
