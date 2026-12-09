"""Zycon SDK: connect your systems to a Zycon gateway.

    from zycon import Gateway
    gw = Gateway("https://zycon-4718edd63124.local", token="eyJ...", verify="gateway.pem")
"""
from .client import Gateway
from .discovered import DiscoveredGateway
from .discovery import discover
from .errors import (BadRequest, ChannelDisabled, Conflict, InvalidResponse,
                     MissingCapability, NotFound, RateLimited, Unauthorized,
                     Unavailable,
                     Unreachable, ZyconError)
from .errors_panel import ConfirmationRequired, NeverWithKey, ZoneRequired
from .events import Event, InvalidSignature, parse_webhook, verify_signature
from .info import Catalog, ConfigResult, GatewayInfo, KeyIdentity
from .models import ActionResult, Point, Reading, Semantics
from .subscriptions import Subscription
from .version import CONTRACT_VERSION, __version__

__all__ = [
    "Gateway", "discover", "DiscoveredGateway", "ZyconError", "Unreachable", "InvalidResponse", "Unauthorized",
    "ChannelDisabled", "MissingCapability", "NotFound", "BadRequest",
    "Unavailable", "RateLimited", "Conflict", "Subscription", "Event", "InvalidSignature", "parse_webhook",
    "verify_signature", "Catalog", "ConfigResult", "GatewayInfo",
    "KeyIdentity", "ActionResult", "Point", "Reading", "Semantics",
    "ZoneRequired", "NeverWithKey", "ConfirmationRequired",
    "CONTRACT_VERSION", "__version__",
]
