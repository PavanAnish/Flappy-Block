"""Report ZIP entry sizes and Android ABIs in a locally supplied APK."""
import argparse
from collections import Counter
from zipfile import ZipFile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("apk")
args = parser.parse_args()

groups = Counter()
abis = Counter()
with ZipFile(args.apk) as apk:
    entries = [entry for entry in apk.infolist() if not entry.is_dir()]
    for entry in entries:
        name = entry.filename
        parts = name.split("/")
        if len(parts) >= 3 and parts[0] == "lib":
            group = "Native libraries"
            abis[parts[1]] += entry.compress_size
        elif name.endswith(".dex"):
            group = "DEX"
        elif name.startswith("assets/"):
            group = "Assets"
        elif name.startswith("res/") or name == "resources.arsc":
            group = "Android resources"
        else:
            group = "Other"
        groups[group] += entry.compress_size

def mib(size):
    return f"{size / (1024 * 1024):.2f} MiB"

print("Compressed ZIP entry sizes (exclude ZIP headers and alignment):")
for group, size in groups.most_common():
    print(f"  {group}: {mib(size)}")
print("Native ABIs:", ", ".join(abis) or "none found")
for abi, size in abis.most_common():
    print(f"  {abi}: {mib(size)}")
print("Largest entries:")
for entry in sorted(entries, key=lambda item: item.compress_size, reverse=True)[:15]:
    print(f"  {mib(entry.compress_size):>12}  {entry.filename}")
