"""Create/check the reproducible, frozen portable OTI R2.1 collector."""
import argparse
import hashlib
import io
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tools/oti-diagnostico360"
PUBLIC = ROOT / "public/diagnostico360/v2"
NAME = "OTI-Diagnostico360-R2.1"
# The web editor continues evolving independently. This input is the exact
# source from the checkpoint that produced the signed-off R2.1 ZIP.
FROZEN_REPORT = SOURCE / "laudo-r2.1.source.html"
FILES = (
    "COLETAR-OTI.cmd", "INICIAR-OTI.cmd", "LEIA-ME.md", "OTI-Active.cs",
    "OTI-Advanced.ps1", "OTI-Diagnostico.ps1", "TESTAR-OTI.cmd",
)

def build():
    template, count = re.subn(
        r'(<script type="application/json" id="report-data">).*?(</script>)',
        r'\g<1>__OTI_REPORT_JSON__\g<2>',
        FROZEN_REPORT.read_text(encoding="utf-8"),
        flags=re.S,
    )
    if count != 1:
        raise ValueError("Expected exactly one report-data script")
    template = template.replace('href="/diagnostico-360"',
                                'href="https://otecnicodeinformatica.com.br/diagnostico-360"')
    contents = {name: (SOURCE / name).read_bytes() for name in FILES}
    contents["laudo-template.html"] = template.encode("utf-8")
    output = io.BytesIO()
    # Stored entries and fixed timestamp make the ZIP byte-reproducible on Windows/Linux.
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_STORED) as archive:
        for name, data in sorted(contents.items()):
            entry = zipfile.ZipInfo(f"{NAME}/{name}", date_time=(2026, 1, 1, 0, 0, 0))
            entry.create_system = 0
            entry.external_attr = 0x20
            archive.writestr(entry, data)
    return output.getvalue()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    archive = build()
    path = PUBLIC / f"{NAME}-portatil.zip"
    checksum = (hashlib.sha256(archive).hexdigest() + "\n").encode("ascii")
    checksum_path = path.with_suffix(".zip.sha256")
    for file, data in ((path, archive), (checksum_path, checksum)):
        if args.check:
            if not file.exists() or file.read_bytes() != data:
                raise SystemExit(f"Stale portable artifact: {file}")
        else:
            file.write_bytes(data)
    print(checksum.decode().strip(), path.name)

if __name__ == "__main__":
    main()
