
import os
from dotenv import load_dotenv
from google import genai

# Load environment variables
load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
model = os.getenv("GEMINI_MODEL")

if not api_key:
    raise ValueError("Gemini API key not found in .env")

# Initialize Gemini client
client = genai.Client(api_key=api_key)

try:
    response = client.models.generate_content(
        model=model,
        contents="Explain what a project brief is in exactly two sentences."
    )

    print("\nGemini API connection successful!")
    print("\nResponse:")
    print(response.text)

except Exception as error:
    print("\nGemini API request failed.")
    print("Error:", error)

finally:
    client.close()
