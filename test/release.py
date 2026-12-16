"""Create a private source ZIP from known files and verify the internal links."""

import hashlib
from pathlib import Path
import re
import zipfile
import os

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT.parent / "LO-MVP.zip"
FILES = """
.env.example .gitignore .prettierignore .prettierrc.json README.md api.js offline.js vercel.json
package-lock.json package.json private.js samples.js server.js preview.js LO-Preview.cmd dist/LO-offline.html
key-check.js LO-Solar.cmd
freeRoutes.js agentApi.js public/decisionAgent.js LO-Agent.cmd test/agent.test.js test/agent_ui.py
api/[...path].js test/vercel.test.js
docs/Presenter.pdf docs/demo.md docs/finance.md docs/model-costs.html docs/models.md
docs/presenter.html docs/spec.md docs/tests.md docs/evidence/opening.png docs/evidence/arabic.png
docs/evidence/stress.png docs/evidence/june.png
public/app.js public/assumptions.js public/chart.js public/copy.js public/core.js
public/planning.js public/overview.js public/setup.js public/quick.js public/scene.js test/planning.test.js
public/profiles.js public/twinSetup.js test/profiles.py
public/company.js public/companyView.js public/companyQuestion.js test/company.test.js
public/examples.js public/history.js public/index.html public/intent.js public/towers.svg
public/mark.svg public/observations.js public/purchase.js public/replay.js public/review.js
public/secondary.js public/style.css public/trust.js public/ui.js
public/fonts/inter-LICENSE.txt public/fonts/inter-latin-wght-normal.woff2
public/fonts/noto-sans-arabic-LICENSE.txt public/fonts/noto-sans-arabic-arabic-wght-normal.woff2
public/samples/faisal.csv public/samples/mariam.csv
test/accessibility.py test/api.test.js test/browser.py test/costs.py test/cross.py test/failures.py
test/finance.test.js test/guide.py test/history.test.js test/holdout.json test/intent.test.js
test/layout.py test/live.js test/offline.py test/oracle.test.js test/private.test.js test/rehearse.py
test/release.py test/requirements.txt test/second.test.js
""".split()


def validate():
    if len(FILES) != len(set(FILES)):
        raise RuntimeError("Duplicate release path")
    if (ROOT / ".env.example").read_text().splitlines() != [
        "OPENROUTER_API_KEY=",
        "OPENROUTER_BACKUP_API_KEY=",
        "OPENROUTER_BACKUP_API_KEY_2=",
        "LO_MAX_CALLS=12",
    ]:
        raise ValueError("Keep credentials out of the example file")
    for name in FILES:
        path = ROOT / name
        if not path.is_file() or path.resolve() != path or path.stat().st_size == 0:
            raise ValueError("Check release input " + name)
        data = path.read_bytes()
        if re.search(
            rb"sk-or-v1-[A-Za-z0-9_-]{12,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
            data,
        ):
            raise ValueError("Sensitive content marker in " + name)
        if name.startswith(("public/", "dist/")) and b"OPENROUTER_API_KEY" in data:
            raise ValueError("Unexpected provider configuration in " + name)
        if name.endswith(".md"):
            for link in re.findall(r"\]\(([^)]*)\)", data.decode("utf8")):
                dest = link.split("#")[0]
                if not dest or dest.startswith(("http://", "https://")):
                    continue
                target = (path.parent / dest).resolve().relative_to(ROOT).as_posix()
                if target not in FILES:
                    raise ValueError("Missing link target " + target + " from " + name)
    print("PASS file list, blank credentials, sensitive markers and internal links")


def pack():
    validate()
    tmp = OUT.with_suffix(".zip.tmp")
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in sorted(FILES):
            info = zipfile.ZipInfo("lo/" + path, (2026, 12, 14, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            archive.writestr(
                info,
                (ROOT / path).read_bytes(),
                compress_type=zipfile.ZIP_DEFLATED,
                compresslevel=9,
            )
    with zipfile.ZipFile(tmp) as archive:
        if archive.testzip() or len(archive.namelist()) != len(FILES):
            raise ValueError("Incomplete ZIP")
        for path in FILES:
            if archive.read("lo/" + path) != (ROOT / path).read_bytes():
                raise ValueError("Byte mismatch " + path)
    os.replace(tmp, OUT)
    print(
        "PASS",
        len(FILES),
        "files in",
        OUT.name,
        "SHA256",
        hashlib.sha256(OUT.read_bytes()).hexdigest(),
    )


if __name__ == "__main__":
    pack()
