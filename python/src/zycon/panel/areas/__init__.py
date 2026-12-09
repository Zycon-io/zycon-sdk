"""Panel areas: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .users import Users
from .cloud import Cloud
from .alarms import Alarms
from .dashboard import Dashboard
from .assets import Assets
from .backup import Backup
from .counters import Counters
from .db_sink import DbSink
from .energy import Energy
from .fleet import Fleet
from .integrations import Integrations
from .proposals import Proposals
from .modbus_server import ModbusServer
from .sparkplug import Sparkplug
from .opcua import Opcua
from .license import License
from .notify import Notify
from .plugin import Plugin
from .network import Network
from .vpn import Vpn
from .remote_access import RemoteAccess
from .updates import Updates
from .system import System
from .rules import Rules
from .settings import Settings
from .signals import Signals
from .sources import Sources
from .routing import Routing
from .snapshots import Snapshots
from .third_party import ThirdParty

AREAS = {
    "users": Users,
    "cloud": Cloud,
    "alarms": Alarms,
    "dashboard": Dashboard,
    "assets": Assets,
    "backup": Backup,
    "counters": Counters,
    "db_sink": DbSink,
    "energy": Energy,
    "fleet": Fleet,
    "integrations": Integrations,
    "proposals": Proposals,
    "modbus_server": ModbusServer,
    "sparkplug": Sparkplug,
    "opcua": Opcua,
    "license": License,
    "notify": Notify,
    "plugin": Plugin,
    "network": Network,
    "vpn": Vpn,
    "remote_access": RemoteAccess,
    "updates": Updates,
    "system": System,
    "rules": Rules,
    "settings": Settings,
    "signals": Signals,
    "sources": Sources,
    "routing": Routing,
    "snapshots": Snapshots,
    "third_party": ThirdParty,
}
