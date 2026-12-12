from django.urls import re_path

from . import views

urlpatterns = [
    re_path(r"^health/?$", views.health, name="health"),
    re_path(r"^shipments/?$", views.shipments_collection, name="shipments-collection"),
    re_path(r"^shipments/(?P<shipment_id>[^/]+)/?$", views.shipment_detail, name="shipment-detail"),
]
