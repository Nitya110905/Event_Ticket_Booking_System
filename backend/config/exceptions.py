from rest_framework.views import exception_handler


def first_message(data):
    if isinstance(data, dict):
        for value in data.values():
            message = first_message(value)
            if message:
                return message
        return None
    if isinstance(data, (list, tuple)):
        for value in data:
            message = first_message(value)
            if message:
                return message
        return None
    return str(data) if data is not None else None


# Every error comes back as {"detail": "..."} so the frontend always has one message to show.
def api_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return None
    data = response.data
    if isinstance(data, dict) and set(data) == {"detail"}:
        response.data = {"detail": str(data["detail"])}
        return response
    response.data = {"detail": first_message(data) or "The request could not be processed.", "errors": data}
    return response
