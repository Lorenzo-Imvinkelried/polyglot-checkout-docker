import uuid

from django.db import models


def generate_tracking_code() -> str:
    return f"TRK-{uuid.uuid4().hex[:8].upper()}"


class Shipment(models.Model):
    order_id = models.CharField(max_length=64)
    payment_id = models.CharField(max_length=64, blank=True, default="")
    customer_email = models.EmailField(max_length=254)
    product_name = models.CharField(max_length=200, blank=True, default="")
    quantity = models.PositiveIntegerField(default=1)
    tracking_code = models.CharField(max_length=32, unique=True)
    status = models.CharField(max_length=32, default="IN_TRANSIT")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "order_id": self.order_id,
            "payment_id": self.payment_id,
            "customer_email": self.customer_email,
            "product_name": self.product_name,
            "quantity": self.quantity,
            "tracking_code": self.tracking_code,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
