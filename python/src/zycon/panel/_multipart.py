"""multipart/form-data with the standard library, for the two panel routes
that take an uploaded file with a form field next to it (OTA verify and
apply: `artifact` + `manifest`)."""
import uuid


def encode(fields=None, files=None):
    """`(content_type, body_bytes)`. `fields` maps name -> str; `files`
    maps name -> (filename, bytes[, content_type])."""
    boundary = "zycon-" + uuid.uuid4().hex
    out = []
    for name, value in (fields or {}).items():
        out.append(f"--{boundary}\r\nContent-Disposition: form-data; "
                   f'name="{name}"\r\n\r\n'.encode() + str(value).encode() + b"\r\n")
    for name, spec in (files or {}).items():
        filename, data = spec[0], spec[1]
        ctype = spec[2] if len(spec) > 2 else "application/octet-stream"
        out.append(f"--{boundary}\r\nContent-Disposition: form-data; "
                   f'name="{name}"; filename="{filename}"\r\n'
                   f"Content-Type: {ctype}\r\n\r\n".encode() + bytes(data) + b"\r\n")
    out.append(f"--{boundary}--\r\n".encode())
    return f"multipart/form-data; boundary={boundary}", b"".join(out)
