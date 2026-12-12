import re
from decimal import ROUND_HALF_UP, Decimal

from rest_framework import serializers


# The API talks in rupees, but prices are stored as whole paise to avoid rounding errors.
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


WHOLE_NUMBER = re.compile(r"^\s*-?\d+\s*$")


# Stricter than IntegerField: rejects 2.5, true and similar values instead of quietly converting them.
class WholeNumberField(serializers.Field):
    default_error_messages = {
        "invalid": "{label} must be a whole number.",
        "min": "{minimum_message}",
        "max": "{maximum_message}",
    }

    def __init__(self, label_text, minimum_message, maximum=None, maximum_message="", **kwargs):
        self.label_text = label_text
        self.minimum_message = minimum_message
        self.maximum = maximum
        self.maximum_message = maximum_message
        kwargs.setdefault("error_messages", {})
        kwargs["error_messages"].setdefault("null", f"{label_text} must be a whole number.")
        super().__init__(**kwargs)

    def to_internal_value(self, data):
        if isinstance(data, bool):
            self.fail("invalid", label=self.label_text)
        if isinstance(data, int):
            value = data
        elif isinstance(data, str) and WHOLE_NUMBER.match(data):
            value = int(data)
        else:
            self.fail("invalid", label=self.label_text)
        if value < 1:
            self.fail("min", minimum_message=self.minimum_message)
        if self.maximum is not None and value > self.maximum:
            self.fail("max", maximum_message=self.maximum_message)
        return value

    def to_representation(self, value):
        return value
