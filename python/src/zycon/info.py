"""What the gateway says about itself and about the calling key, and what
the config plane answers."""
from dataclasses import dataclass, field
from typing import Optional

from .models import Point


@dataclass(frozen=True)
class KeyIdentity:
    """`whoami`: the calling key's name and capabilities. Answered to any
    valid key (telling a key what it may do grants nothing)."""
    name: str
    capabilities: list
    raw: dict = field(repr=False, compare=False)

    @classmethod
    def from_json(cls, d):
        return cls(name=d.get("consumer"), capabilities=list(d.get("scope") or []), raw=d)


@dataclass(frozen=True)
class GatewayInfo:
    """`GET /api/v1/`. `channels` says which integration channels are ON
    (`rest`, `events`, `mcp`): "not answering" and "not switched on" are
    two different diagnoses."""
    contract_version: str
    device_name: str
    channels: dict
    key_name: Optional[str]
    capabilities: list
    raw: dict = field(repr=False, compare=False)

    @classmethod
    def from_json(cls, d):
        dev = d.get("device") or {}
        key = d.get("your_key") or {}
        return cls(contract_version=d.get("contract_version"),
                   device_name=dev.get("name"), channels=dict(dev.get("channels") or {}),
                   key_name=key.get("name"),
                   capabilities=list(key.get("capabilities") or []), raw=d)


@dataclass(frozen=True)
class Catalog:
    """`GET /api/v1/capabilities`: the exposed points, plus the closed
    vocabulary of resource kinds, actions and event types."""
    contract_version: str
    points: list
    resource_kinds: list
    actions: list
    event_types: list
    raw: dict = field(repr=False, compare=False)

    def find(self, name, kind=None):
        """The point with that name (and `kind`, if given), or None."""
        for p in self.points:
            if p.name == name and (kind is None or p.kind == kind):
                return p
        return None

    @classmethod
    def from_json(cls, d):
        voc = d.get("vocabulary") or {}
        return cls(contract_version=d.get("contract_version"),
                   points=[Point.from_json(p) for p in d.get("capabilities") or []],
                   resource_kinds=list(voc.get("resources") or []),
                   actions=list(voc.get("actions") or []),
                   event_types=list(voc.get("events") or []), raw=d)


@dataclass(frozen=True)
class ConfigResult:
    """`POST /api/v1/config/apply`. With `ok=False` the document failed
    validation and NOTHING was written; `errors` says what. With
    `dry_run=True` nothing was written either: `diff` is what would be."""
    ok: bool
    dry_run: bool
    prune: bool
    diff: dict
    errors: list
    summary: Optional[dict]
    raw: dict = field(repr=False, compare=False)

    @classmethod
    def from_json(cls, d):
        return cls(ok=d.get("ok") is True, dry_run=bool(d.get("dry_run")),
                   prune=bool(d.get("prune")), diff=dict(d.get("diff") or {}),
                   errors=list(d.get("errors") or []), summary=d.get("summary"), raw=d)
