import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .models import Shipment, generate_tracking_code


def health(request):
    if request.method != "GET":
        return JsonResponse({"error": "Método no permitido"}, status=405)

    return JsonResponse({"status": "ok"})


@csrf_exempt
def shipments_collection(request):
    if request.method == "GET":
        items = [shipment.to_dict() for shipment in Shipment.objects.all()]
        return JsonResponse({"shipments": items})

    if request.method == "POST":
        try:
            body = json.loads(request.body.decode("utf-8") or "{}")
        except (UnicodeDecodeError, json.JSONDecodeError):
            return JsonResponse({"error": "El cuerpo de la petición debe ser JSON válido"}, status=400)

        order_id = str(body.get("order_id", "")).strip()
        payment_id = str(body.get("payment_id", "")).strip()
        customer_email = str(body.get("customer_email", "")).strip()
        product_name = str(body.get("product_name", "")).strip()

        try:
            quantity = int(body.get("quantity", 1))
        except (TypeError, ValueError):
            return JsonResponse({"error": "quantity debe ser un entero positivo"}, status=400)

        if not order_id or not customer_email:
            return JsonResponse(
                {"error": "Los campos order_id y customer_email son obligatorios"},
                status=400,
            )

        if quantity < 1:
            return JsonResponse({"error": "quantity debe ser mayor o igual a 1"}, status=400)

        shipment = Shipment.objects.create(
            order_id=order_id,
            payment_id=payment_id,
            customer_email=customer_email,
            product_name=product_name,
            quantity=quantity,
            tracking_code=generate_tracking_code(),
            status="IN_TRANSIT",
        )

        return JsonResponse(shipment.to_dict(), status=201)

    return JsonResponse({"error": "Método no permitido"}, status=405)


def shipment_detail(request, shipment_id: str):
    if request.method != "GET":
        return JsonResponse({"error": "Método no permitido"}, status=405)

    lookup = shipment_id.strip()
    shipment = None

    if lookup.isdigit():
        shipment = Shipment.objects.filter(id=int(lookup)).first()

    if shipment is None:
        shipment = Shipment.objects.filter(tracking_code__iexact=lookup).first()

    if shipment is None:
        return JsonResponse({"error": "Envío no encontrado"}, status=404)

    return JsonResponse(shipment.to_dict())
