"""The records discovery has heard so far: each one once, and not without
end.

Anyone on the network can answer mDNS, as often as it likes. Without a
bound, a flood of answers during the few seconds of `discover()` would
pile up hundreds of megabytes of copies. So a record already heard is not
stored again, only records that can describe a gateway are kept (the
service's PTR, SRV/TXT of its instances, A/AAAA of any host), and past
`MAX_RECORDS` records or `MAX_INSTANCES` instances the rest is ignored.
"""
from . import mdns_packet as m
from .discovered import SERVICE

MAX_RECORDS = 1024
MAX_INSTANCES = 32


def _hashable(data):
    if isinstance(data, dict):
        return tuple(sorted(data.items()))
    if isinstance(data, list):
        return tuple(data)
    return data


def _wanted(r):
    if r["type"] == m.PTR:
        return r["name"] == SERVICE
    if r["type"] in (m.SRV, m.TXT):
        return r["name"].endswith("." + SERVICE)
    return r["type"] in (m.A, m.AAAA)


class RecordStore:
    def __init__(self, max_records=MAX_RECORDS, max_instances=MAX_INSTANCES):
        self._max_records, self._max_instances = max_records, max_instances
        self._records, self._instances = {}, set()

    def add(self, records):
        for r in records:
            key = (r["name"], r["type"], _hashable(r["data"]))
            if key in self._records or not _wanted(r) or len(self._records) >= self._max_records:
                continue
            if r["type"] == m.PTR:
                inst = r["data"].lower()
                if inst not in self._instances and len(self._instances) >= self._max_instances:
                    continue
                self._instances.add(inst)
            self._records[key] = r

    def records(self):
        return list(self._records.values())
