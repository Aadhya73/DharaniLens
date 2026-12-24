
def compare_documents(records):

    registry = records.get("registry", {})
    mutation = records.get("mutation", {})
    khatauni = records.get("khatauni", {})

    fields = ["owner_name", "khasra_number", "area"]

    results = {}

    for field in fields:

        values = {
            "registry": registry.get(field),
            "mutation": mutation.get(field),
            "khatauni": khatauni.get(field)
        }

        available = [
            value for value in values.values()
            if value is not None and value != ""
        ]

        if not available:
            status = "NOT_PROVIDED"
        elif len(available) != 3:
            status = "INCOMPLETE"
        elif len(set(map(str, available))) == 1:
            status = "MATCH"
        else:
            status = "POSSIBLE_MISMATCH"

        results[field] = {
            "values": values,
            "status": status
        }

    return {
        "verification_status": "REVIEW_REQUIRED",
        "comparison": results,
        "note": "Automated comparison only. Human review is required."
    }
