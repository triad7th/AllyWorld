#!/bin/bash
# Builds and checks this checkout, then puts it on the owner's private Tailscale
# page, next to the install pages of the other Ally apps. Nothing is public.
# Usage: scripts/phone_preview.sh
#
# $DIRECT_DIR is served by a web server on this Mac only, which `tailscale serve`
# shows to the owner's own devices (see tools/direct_install.sh in AlexFighters).
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
out="${DIRECT_DIR:-$HOME/Developer/DirectInstall}/AllyWorld"

python3 "$root/scripts/build.py"
python3 "$root/scripts/check_site.py"
node "$root/scripts/check_layout.mjs"

host="$(tailscale status --json | python3 -c 'import json,sys; print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))')"
url="https://$host/AllyWorld/"
mkdir -p "$out"
rsync -a --delete "$root/dist/" "$out/"
curl -fsS -o /dev/null --max-time 15 "$url" || { echo "Copied to $out, but $url does not answer." >&2; exit 1; }
echo "On the phone: $url ($(git -C "$root" branch --show-current) $(git -C "$root" rev-parse --short HEAD))"
