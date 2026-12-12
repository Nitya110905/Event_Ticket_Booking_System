from decimal import ROUND_HALF_UP, Decimal

from rest_framework import serializers


class RupeesField(serializers.DecimalField):
    def __init__(self, **kwargs):
        kwargs.setdefault("max_digits", 10)
        kwargs.setdefault("decimal_places", 2)
        kwargs.setdefault("min_value", Decimal("0"))
        kwargs.setdefault("coerce_to_string", True)
        super().__init__(**kwargs)

    def to_internal_value(self, data):
        rupees = super().to_internal_value(data)
        return int((rupees * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP))

    def to_representation(self, value):
        return super().to_representation(Decimal(value) / 100)

    def run_validators(self, value):
        super().run_validators(Decimal(value) / 100)
