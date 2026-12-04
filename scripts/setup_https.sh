#!/usr/bin/env bash
# One-click HTTPS for bdcode.top — RUN THIS ONLY AFTER ICP 备案 IS APPROVED.
# Uses Caddy as a reverse proxy: auto issues + auto-renews a Let's Encrypt cert,
# and redirects HTTP->HTTPS, so the browser "不安全" warning disappears.
# The OJ backend is moved to 127.0.0.1:8080 so Caddy can own public ports 80/443.
#
# Usage (on the server as root):  bash /root/oj/setup_https.sh
# Override domain:                DOMAIN=bdcode.top bash /root/oj/setup_https.sh
set -euo pipefail

DOMAIN="${DOMAIN:-bdcode.top}"
OJ=/root/oj
COMPOSE="$OJ/docker-compose.yml"

echo "[https] preflight: is port 80 still blocked by ICP filing?"
body="$(curl -s --max-time 15 "http://$DOMAIN/" 2>/dev/null | head -c 300 || true)"
if echo "$body" | grep -qi "ICP Filing"; then
  echo "[https] ERROR: http://$DOMAIN still returns the ICP-filing block page." >&2
  echo "[https] Finish ICP 备案 (and bind the domain to this server) first, then re-run." >&2
  exit 1
fi
echo "[https] port 80 reachable (not blocked). proceeding."

echo "[https] 1) move OJ backend to 127.0.0.1:8080 (free public 80/443 for Caddy)..."
if ! grep -q "127.0.0.1:8080:8000" "$COMPOSE"; then
  cp "$COMPOSE" "$COMPOSE.bak-https"
  sed -i 's#- "0.0.0.0:80:8000"#- "127.0.0.1:8080:8000"#' "$COMPOSE"
  sed -i '/- "0.0.0.0:443:1443"/d' "$COMPOSE"
fi

echo "[https] 2) install caddy (if missing)..."
command -v caddy >/dev/null 2>&1 || { apt-get update -y && apt-get install -y caddy; }

echo "[https] 3) write Caddyfile..."
cat > /etc/caddy/Caddyfile <<EOF
$DOMAIN {
    reverse_proxy 127.0.0.1:8080
}
EOF

echo "[https] 4) recreate OJ backend on 127.0.0.1:8080..."
( cd "$OJ" && docker compose up -d )

echo "[https] 5) enable+restart caddy (auto-requests Let's Encrypt cert; HTTP->HTTPS redirect is automatic)..."
systemctl enable caddy >/dev/null 2>&1 || true
caddy validate --config /etc/caddy/Caddyfile
systemctl restart caddy

echo "[https] 6) set website_base_url = https://$DOMAIN ..."
sleep 6
docker exec oj-oj-backend-1 python3 manage.py shell -c \
  "from options.options import SysOptions; SysOptions.website_base_url='https://$DOMAIN'; print('base_url=',SysOptions.website_base_url)" || true

echo "[https] 7) verify HTTPS (first cert issuance can take ~10-30s)..."
sleep 12
curl -s -o /dev/null -w "https://$DOMAIN/ -> HTTP %{http_code}\n" --max-time 25 "https://$DOMAIN/" || true

echo
echo "[https] DONE. Cert auto-renews via Caddy (no action needed)."
echo "[https] Next: add your ICP number in admin -> 网站设置 -> 页脚 (see snippet in OJ维护手册.md)."
