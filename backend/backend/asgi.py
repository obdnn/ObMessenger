import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from messenger.middleware import JwtAuthMiddleware
import messenger.routing

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')

application = ProtocolTypeRouter({
    "http" : get_asgi_application(),
    "websocket" :JwtAuthMiddleware(
        URLRouter(
            messenger.routing.websocket_urlpatterns
        )
    ),
})
