
from analyzer.services.gemini_service import analyze_project_request


sample_request = """
Build a modern website for my business with homepage,
services and contact sections. Customers should be able
to contact us through a form. I need it completed soon.
"""

try:
    result = analyze_project_request(sample_request)

    print("\nBriefReady analysis successful!\n")

    print("REQUIREMENTS:")
    for item in result["requirements"]:
        print(f"\n- {item['title']}")
        print(f"  Status: {item['status']}")
        print(f"  Evidence: {item['evidence']}")

    print("\nAMBIGUOUS ITEMS:")
    for item in result["ambiguous_items"]:
        print("-", item["phrase"])

    print("\nMISSING DECISIONS:")
    for item in result["missing_decisions"]:
        print("-", item["decision"])

    print("\nDRAFT BRIEF:")
    print(result["draft_brief"]["project_overview"])

    print("\nCLIENT QUESTIONS:")
    for item in result["client_questions"]:
        print(f"- [{item['priority']}] {item['question']}")

except Exception as error:
    print("Analysis failed:", error)
