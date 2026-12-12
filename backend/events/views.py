from django.db import IntegrityError
from rest_framework import generics
from rest_framework.exceptions import ValidationError

from .models import Event
from .permissions import IsAdminOrReadOnly, is_admin
from .search import search_events
from .serializers import EventSerializer


def duplicate_code_error(serializer):
    code = serializer.validated_data.get("code", "")
    return ValidationError({"event_code": [f"An event with code {code} already exists."]})


class SavesSafely:
    def perform_create(self, serializer):
        try:
            serializer.save()
        except IntegrityError:
            raise duplicate_code_error(serializer)

    def perform_update(self, serializer):
        try:
            serializer.save()
        except IntegrityError:
            raise duplicate_code_error(serializer)


class EventListCreateView(SavesSafely, generics.ListCreateAPIView):
    serializer_class = EventSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        include_past = self.request.query_params.get("include_past", "").lower() in {"1", "true", "yes"}
        if include_past and is_admin(self.request.user):
            return Event.objects.all()
        return Event.objects.upcoming()


class EventDetailView(SavesSafely, generics.RetrieveUpdateDestroyAPIView):
    serializer_class = EventSerializer
    permission_classes = [IsAdminOrReadOnly]
    queryset = Event.objects.all()


class EventSearchView(generics.ListAPIView):
    serializer_class = EventSerializer

    def get_queryset(self):
        return search_events(self.request.query_params)
