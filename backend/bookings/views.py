from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import BookingSerializer, BookTicketsSerializer
from .services import book_tickets


class BookTicketsView(APIView):
    def post(self, request, event_id):
        serializer = BookTicketsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = book_tickets(request.user, event_id, serializer.validated_data["tickets"])
        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)
