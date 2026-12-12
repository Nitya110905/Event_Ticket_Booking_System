from django.urls import path

from .views import BookTicketsView

urlpatterns = [
    path("events/<int:event_id>/book", BookTicketsView.as_view(), name="book-tickets"),
]
