// Panel areas: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { PanelCall } from "../call.js";
import { USERS_ROUTES, users } from "./users.js";
import { CLOUD_ROUTES, cloud } from "./cloud.js";
import { ALARMS_ROUTES, alarms } from "./alarms.js";
import { DASHBOARD_ROUTES, dashboard } from "./dashboard.js";
import { ASSETS_ROUTES, assets } from "./assets.js";
import { BACKUP_ROUTES, backup } from "./backup.js";
import { COUNTERS_ROUTES, counters } from "./counters.js";
import { DB_SINK_ROUTES, dbSink } from "./db_sink.js";
import { ENERGY_ROUTES, energy } from "./energy.js";
import { FLEET_ROUTES, fleet } from "./fleet.js";
import { INTEGRATIONS_ROUTES, integrations } from "./integrations.js";
import { PROPOSALS_ROUTES, proposals } from "./proposals.js";
import { MODBUS_SERVER_ROUTES, modbusServer } from "./modbus_server.js";
import { SPARKPLUG_ROUTES, sparkplug } from "./sparkplug.js";
import { OPCUA_ROUTES, opcua } from "./opcua.js";
import { LICENSE_ROUTES, license } from "./license.js";
import { NOTIFY_ROUTES, notify } from "./notify.js";
import { PLUGIN_ROUTES, plugin } from "./plugin.js";
import { NETWORK_ROUTES, network } from "./network.js";
import { VPN_ROUTES, vpn } from "./vpn.js";
import { REMOTE_ACCESS_ROUTES, remoteAccess } from "./remote_access.js";
import { UPDATES_ROUTES, updates } from "./updates.js";
import { SYSTEM_ROUTES, system } from "./system.js";
import { RULES_ROUTES, rules } from "./rules.js";
import { SETTINGS_ROUTES, settings } from "./settings.js";
import { SIGNALS_ROUTES, signals } from "./signals.js";
import { SOURCES_ROUTES, sources } from "./sources.js";
import { ROUTING_ROUTES, routing } from "./routing.js";
import { SNAPSHOTS_ROUTES, snapshots } from "./snapshots.js";
import { THIRD_PARTY_ROUTES, thirdParty } from "./third_party.js";

export function buildAreas(c: PanelCall) {
  return {
    users: users(c),
    cloud: cloud(c),
    alarms: alarms(c),
    dashboard: dashboard(c),
    assets: assets(c),
    backup: backup(c),
    counters: counters(c),
    dbSink: dbSink(c),
    energy: energy(c),
    fleet: fleet(c),
    integrations: integrations(c),
    proposals: proposals(c),
    modbusServer: modbusServer(c),
    sparkplug: sparkplug(c),
    opcua: opcua(c),
    license: license(c),
    notify: notify(c),
    plugin: plugin(c),
    network: network(c),
    vpn: vpn(c),
    remoteAccess: remoteAccess(c),
    updates: updates(c),
    system: system(c),
    rules: rules(c),
    settings: settings(c),
    signals: signals(c),
    sources: sources(c),
    routing: routing(c),
    snapshots: snapshots(c),
    thirdParty: thirdParty(c),
  };
}

export const ROUTES = {
  users: USERS_ROUTES,
  cloud: CLOUD_ROUTES,
  alarms: ALARMS_ROUTES,
  dashboard: DASHBOARD_ROUTES,
  assets: ASSETS_ROUTES,
  backup: BACKUP_ROUTES,
  counters: COUNTERS_ROUTES,
  dbSink: DB_SINK_ROUTES,
  energy: ENERGY_ROUTES,
  fleet: FLEET_ROUTES,
  integrations: INTEGRATIONS_ROUTES,
  proposals: PROPOSALS_ROUTES,
  modbusServer: MODBUS_SERVER_ROUTES,
  sparkplug: SPARKPLUG_ROUTES,
  opcua: OPCUA_ROUTES,
  license: LICENSE_ROUTES,
  notify: NOTIFY_ROUTES,
  plugin: PLUGIN_ROUTES,
  network: NETWORK_ROUTES,
  vpn: VPN_ROUTES,
  remoteAccess: REMOTE_ACCESS_ROUTES,
  updates: UPDATES_ROUTES,
  system: SYSTEM_ROUTES,
  rules: RULES_ROUTES,
  settings: SETTINGS_ROUTES,
  signals: SIGNALS_ROUTES,
  sources: SOURCES_ROUTES,
  routing: ROUTING_ROUTES,
  snapshots: SNAPSHOTS_ROUTES,
  thirdParty: THIRD_PARTY_ROUTES,
} as const;
