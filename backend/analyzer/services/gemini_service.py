
import json
import os
import logging


from .validation import validate_analysis
from dotenv import load_dotenv
from google import genai
logger = logging.getLogger(__name__)

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL")


class GeminiAnalysisError(Exception):
    """Raised when Gemini analysis fails or returns invalid data."""



ANALYSIS_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "requirements": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "title": {"type": "STRING"},
                    "category": {"type": "STRING"},
                    "status": {"type": "STRING"},
                    "evidence": {"type": "STRING"},
                    "explanation": {"type": "STRING"}
                },
                "required": [
                    "title", "category", "status",
                    "evidence", "explanation"
                ]
            }
        },
        "ambiguous_items": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "phrase": {"type": "STRING"},
                    "reason": {"type": "STRING"},
                    "question": {"type": "STRING"}
                },
                "required": ["phrase", "reason", "question"]
            }
        },
        "missing_decisions": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "decision": {"type": "STRING"},
                    "reason": {"type": "STRING"},
                    "question": {"type": "STRING"}
                },
                "required": ["decision", "reason", "question"]
            }
        },
        "draft_brief": {
            "type": "OBJECT",
            "properties": {
                "project_overview": {"type": "STRING"},
                "objectives": {
                    "type": "ARRAY",
                    "items": {"type": "STRING"}
                },
                "confirmed_scope": {
                    "type": "ARRAY",
                    "items": {"type": "STRING"}
                },
                "scope_to_confirm": {
                    "type": "ARRAY",
                    "items": {"type": "STRING"}
                },
                "deliverables": {
                    "type": "ARRAY",
                    "items": {"type": "STRING"}
                },
                "proposed_deliverables": {
                    "type": "ARRAY",
                    "items": {"type": "STRING"}
                },
                "timeline": {"type": "STRING"},
                "constraints": {
                    "type": "ARRAY",
                    "items": {"type": "STRING"}
                }
            },
            "required": [
                "project_overview",
                "objectives",
                "confirmed_scope",
                "scope_to_confirm",
                "deliverables",
                "proposed_deliverables",
                "timeline",
                "constraints"
            ]
        },
        "checklist": {
            "type": "ARRAY",
            "items": {"type": "STRING"}
        },
        "client_questions": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "question": {"type": "STRING"},
                    "priority": {"type": "STRING"},
                    "reason": {"type": "STRING"}
                },
                "required": ["question", "priority", "reason"]
            }
        }
    },
    "required": [
        "requirements",
        "ambiguous_items",
        "missing_decisions",
        "draft_brief",
        "checklist",
        "client_questions"
    ]
}


def analyze_project_request(request_text):
    if not GEMINI_API_KEY or not GEMINI_MODEL:
        raise GeminiAnalysisError(
            "Gemini configuration is missing. Check backend/.env."
        )

    prompt = f"""
You are BriefReady, a strict and evidence-based project requirements analyst.

Your job is to convert the client's original request into a
structured project brief without inventing or assuming requirements.

CORE PRINCIPLE:
Only information explicitly stated by the client can be classified
as confirmed. Common industry practices are not automatically
client requirements.

CLASSIFICATION RULES:

1. CONFIRMED REQUIREMENTS
- Include only requirements explicitly requested by the client.
- Each requirement must represent one distinct feature, outcome,
  constraint, or decision.
- Use the shortest exact quotation that supports that requirement.
- The evidence must be copied character-for-character from the
  original request.
- Do not reuse broad evidence for unrelated requirements.

2. UNCLEAR REQUIREMENTS
- Use this when the client mentions something but does not define
  its expected meaning or behavior sufficiently.
- Examples: "modern", "simple", "user-friendly", "fast".
- Include the exact phrase that makes the requirement unclear.
- Explain briefly what needs clarification.

3. AMBIGUOUS ITEMS
- Identify vague words and phrases that could have multiple meanings.
- Do not create ambiguity that does not exist in the request.
- Include a practical clarification question.

4. MISSING DECISIONS
- Identify important project decisions not specified by the client.
- Examples include budget, platform, hosting, content, integrations,
  and deadlines, when relevant.
- These are unanswered questions, NOT confirmed requirements.
- Do not add every imaginable project decision. Include only
  decisions relevant to the requested project.

5. DRAFT BRIEF
- project_overview: Describe only the requested project.
- objectives: Include only explicitly stated objectives.
- confirmed_scope: Include only confirmed requirements.
- scope_to_confirm: Include unclear requirements and unresolved
  decisions, clearly marked "To be confirmed".
- deliverables: Include only explicitly requested outputs.
- proposed_deliverables: Include useful suggestions that the client
  has not requested or approved. Keep these separate.
- timeline: Use the client's stated timeline. If it is vague or
  absent, write "To be confirmed".
- constraints: Include only explicitly stated constraints.
  Do not invent budget, technology, platform, or other restrictions.

6. CHECKLIST
- Include actionable items based only on confirmed scope.
- Do not add proposed features as confirmed checklist tasks.
- Keep each item short and specific.

7. CLIENT QUESTIONS
- Ask concise questions that resolve actual uncertainties.
- Prioritize decisions that could significantly affect scope,
  cost, implementation, or delivery.
- Use only High, Medium, or Low priorities.
- Avoid asking questions whose answers are already explicit.

OUTPUT QUALITY:
- Be concise and avoid repeating the same information.
- Prefer specific wording over generic explanations.
- Do not write long paragraphs.
- Do not fabricate evidence or client decisions.
- Return only data matching the supplied JSON schema.


STRICT EVIDENCE AND ASSUMPTION RULES:

1. OBJECTIVES
- Include only objectives explicitly stated by the client.
- Do not infer business goals from requested features.
- If no explicit objective is stated, return an empty list.

2. CONFIRMED DELIVERABLES
- Include only deliverables directly requested by the client.
- Do not add standard industry expectations.
- Do not assume responsive design, SEO, authentication,
  deployment, hosting, analytics, or security features.

3. PROPOSED DELIVERABLES
- Suggestions must be optional and clearly separated.
- Never present suggestions as confirmed requirements.
- Do not suggest features merely because they are common.

4. CONSTRAINTS
- Include only explicit limitations or restrictions.
- Do not convert vague wording into a confirmed constraint.
- Put unclear timelines under scope_to_confirm instead.

5. MISSING DECISIONS
- Include decisions that are necessary to clarify the
  explicitly requested functionality.
- Avoid optional technical decisions unless they materially
  affect implementation.
- Prioritize questions that block scope, functionality,
  delivery, or acceptance.

6. EVIDENCE
- Every confirmed or unclear requirement must have an exact
  supporting phrase from the original request.
- Never fabricate or paraphrase evidence.
- Do not classify assumptions as requirements.

7. REQUIREMENT TITLES
- Use neutral, descriptive titles.
- Do not imply a specific interpretation of unclear requirements.
- For example, use "Delivery Timeline", not "Fast Completion Timeline"
  when the client says "soon".

8. CHECKLIST
- Every checklist item must correspond to confirmed scope.
- Describe the requested outcome, not an assumed implementation.
- Do not introduce content placeholders, testing, deployment,
  documentation, or other tasks unless explicitly requested.
- Keep checklist items concise and actionable.

9. MISSING DECISIONS
- Distinguish essential decisions from optional technical preferences.
- Include only decisions that materially affect the requested
  functionality, scope, acceptance, or delivery.
- Do not automatically ask about hosting, domains, CMS,
  or technology choices for every website request.
- Avoid duplicate questions already covered by ambiguous_items.



ORIGINAL PROJECT REQUEST:
<request>
{request_text}
</request>
"""

    client = genai.Client(api_key=GEMINI_API_KEY)

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "response_schema": ANALYSIS_SCHEMA,
                "temperature": 0.2
            }
        )

        if not response.text:
            raise GeminiAnalysisError(
                "Gemini returned an empty response."
            )

        result = json.loads(response.text)

        validate_analysis(result, request_text)

        return result

    except GeminiAnalysisError:
        raise

    except json.JSONDecodeError as error:
        raise GeminiAnalysisError(
            "Gemini returned invalid JSON."
        ) from error

    except Exception as error:
        logger.exception("Gemini analysis failed: %s", error)

        raise GeminiAnalysisError(
            "Unable to analyze the project request."
        ) from error

    finally:
        client.close()
