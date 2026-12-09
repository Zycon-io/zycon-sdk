"""The shapes the gateway returns, as plain dataclasses.

Each one keeps the decoded JSON in `raw`, so a field the gateway adds in a
later /v1 release (additive changes never bump the version) is reachable
before this SDK learns its name. Field names follow the wire contract
(the gateway's `/api/v1/openapi.json`).
"""
from dataclasses import dataclass, field
from typing import Any, Optional


@dataclass(frozen=True)
class Semantics:
    unit: Optional[str] = None
    min: Optional[float] = None
    max: Optional[float] = None
    asset_id: Optional[int] = None
    asset: Optional[str] = None
    category: Optional[str] = None
    parent: Optional[str] = None

    @classmethod
    def from_json(cls, d):
        d = d or {}
        rng = d.get("range") or {}
        topo = d.get("topology") or {}
        return cls(unit=d.get("unit"), min=rng.get("min"), max=rng.get("max"),
                   asset_id=topo.get("asset_id"), asset=topo.get("name"),
                   category=topo.get("category"), parent=topo.get("parent"))


@dataclass(frozen=True)
class Reading:
    """One resolved value. `quality` is `good`, `stale` (there is a reading
    but it is old for that signal's cadence) or `bad` (there is none)."""
    name: str
    kind: str
    value: Any
    quality: str
    ts: float
    semantics: Semantics
    raw: dict = field(repr=False, compare=False)

    @property
    def good(self):
        return self.quality == "good"

    @classmethod
    def from_json(cls, d):
        return cls(name=d["name"], kind=d["kind"], value=d.get("value"),
                   quality=d["quality"], ts=d["ts"],
                   semantics=Semantics.from_json(d.get("semantics")), raw=d)


@dataclass(frozen=True)
class Point:
    """One entry of the gateway's catalog («Cosa esporre»). `kind` is
    `read`, `command` or `event`; `type` the resource kind, action or event
    type; `href`/`method` the ready-made call (None for an event, which the
    gateway delivers to you instead)."""
    id: int
    name: str
    kind: str
    type: Optional[str]
    data_type: Optional[str]
    writable: bool
    enabled: bool
    required_scope: Optional[str]
    href: Optional[str]
    method: Optional[str]
    semantics: Semantics
    raw: dict = field(repr=False, compare=False)

    @classmethod
    def from_json(cls, d):
        return cls(id=d["id"], name=d["name"], kind=d["kind"], type=d.get("type"),
                   data_type=d.get("data_type"), writable=bool(d.get("writable")),
                   enabled=bool(d.get("enabled")), required_scope=d.get("required_scope"),
                   href=d.get("href"), method=d.get("method"),
                   semantics=Semantics.from_json(d.get("semantics")), raw=d)


@dataclass(frozen=True)
class ActionResult:
    """`ok=False` is NOT a transport error: the request arrived and the
    command was refused; `error` says why."""
    ok: bool
    error: Optional[str]
    raw: dict = field(repr=False, compare=False)

    def __bool__(self):
        return self.ok

    @classmethod
    def from_json(cls, d):
        return cls(ok=d.get("ok") is True, error=d.get("error"), raw=d)
