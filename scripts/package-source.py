"""Create a clean source distribution using an explicit project allowlist."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent
folders = (".github", ".openai", "app", "components", "db", "docs", "drizzle", "lib",
           "public", "samples", "scripts", "tests", "vendor", "worker")
files = (".gitignore", ".npmrc", "README.md", "package.json", "package-lock.json",
         "cloudflare-env.d.ts", "drizzle.config.ts", "eslint.config.mjs", "next.config.ts",
         "postcss.config.mjs", "tsconfig.json", "vite.config.ts")
target = root / "public" / "RiskLens-source.zip"
paths = [root / name for name in files]
for folder in folders:
    paths.extend(sorted((root / folder).rglob("*")))
with ZipFile(target, "w", ZIP_DEFLATED) as archive:
    for path in paths:
        if path.is_file() and path != target and path.name != "responsive-check.html":
            archive.write(path, "risklens/" + str(path.relative_to(root)))
print(target)

