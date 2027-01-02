#!/usr/bin/env bash
# Adds the Custom Floors server to the machine that already runs the website (Ubuntu, Debian or Amazon Linux with nginx).
#   curl -fsSL https://raw.githubusercontent.com/janisjulijs/chess-adventures-of-the-knight/main/server/install.sh | sudo bash
# Run it again to update. To take it off again: ... | sudo bash -s remove   (accounts and floors stay in /var/lib/knight)
set -euo pipefail
SITE="${KNIGHT_SITE:-studiopleiades.com}"
FROM="${KNIGHT_FROM:-https://raw.githubusercontent.com/janisjulijs/chess-adventures-of-the-knight/main}"
NGX="${NGINX_DIR:-/etc/nginx}"; DIR=/opt/knight; DATA=/var/lib/knight; CONF=/etc/knight.env
main() {
  [ "$(id -u)" = 0 ] || { echo "Run this with sudo"; exit 1; }
  command -v systemctl >/dev/null || { echo "This machine has no systemd"; exit 1; }
  command -v nginx >/dev/null || { echo "nginx is not on this machine. Is this the one that runs $SITE?"; exit 1; }
  nginx -t >/dev/null 2>&1 || { echo "nginx already has a problem in its settings, so I'm not touching it:"; nginx -t; exit 1; }
  if [ "${1:-}" = remove ]; then link off; systemctl disable -q --now knight || true; rm -f /etc/systemd/system/knight.service /usr/local/bin/knight; rm -rf "$DIR"; systemctl daemon-reload; echo "Removed. The website is as it was."; return; fi
  case "$(uname -m)" in x86_64) N=x64;; aarch64) N=arm64;; *) echo "Unknown processor"; exit 1;; esac
  command -v tar >/dev/null && command -v gzip >/dev/null || { (apt-get update -qq && apt-get install -y -qq tar gzip) || dnf install -y -q tar gzip; }
  T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir -p "$DIR"
  if [ ! -x "$DIR/node/bin/node" ]; then
    echo "Getting Node.js"; U=https://nodejs.org/dist/latest-v24.x; curl -fsSL "$U/SHASUMS256.txt" -o "$T/sums"; F=$(grep -o "node-v[0-9.]*-linux-$N.tar.gz" "$T/sums" | head -1)
    curl -fsSL "$U/$F" -o "$T/$F"; (cd "$T" && grep " $F\$" sums | sha256sum -c --quiet); mkdir -p "$T/node"; tar -xzf "$T/$F" -C "$T/node" --strip-components=1; "$T/node/bin/node" -e 0 || { echo "This Linux is too old for Node.js 24. Nothing was changed."; exit 1; }; rm -rf "$DIR/node"; mv "$T/node" "$DIR/node"
  fi
  echo "Getting the game server"; curl -fsSL "$FROM/server/server.mjs" -o "$T/server.mjs"; curl -fsSL "$FROM/src/engine.js" -o "$T/engine.js"; "$DIR/node/bin/node" --check "$T/server.mjs"; install -m 644 "$T/server.mjs" "$T/engine.js" "$DIR/"
  id knight >/dev/null 2>&1 || useradd --system --home-dir "$DATA" --shell /usr/sbin/nologin knight
  install -d -o knight -g knight -m 700 "$DATA"
  PORT=8787; if [ -f "$CONF" ]; then PORT=$(sed -n 's/^KNIGHT_PORT=//p' "$CONF"); else while (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null; do PORT=$((PORT+1)); done; fi
  [ -f "$CONF" ] || { cat > "$CONF" <<EOF
KNIGHT_DATA=$DATA
KNIGHT_PORT=$PORT
# To check emails with a code, fill these in and run: sudo systemctl restart knight
#SMTP_HOST=email-smtp.eu-north-1.amazonaws.com
#SMTP_PORT=465
#SMTP_USER=
#SMTP_PASS=
#MAIL_FROM=no-reply@studiopleiades.com
EOF
  }
  chown root:knight "$CONF"; chmod 640 "$CONF"
  SAFE=$'NoNewPrivileges=yes\nProtectSystem=strict\nProtectHome=yes\nPrivateTmp=yes\nPrivateDevices=yes\nReadWritePaths='"$DATA"
  cat > /etc/systemd/system/knight.service <<EOF
[Unit]
Description=Custom Floors
After=network.target
[Service]
User=knight
EnvironmentFile=$CONF
ExecStart=$DIR/node/bin/node --no-warnings --max-old-space-size=96 $DIR/server.mjs
# the website always comes first
Nice=10
CPUWeight=30
MemoryMax=256M
Restart=always
RestartSec=2
$SAFE
[Install]
WantedBy=multi-user.target
EOF
  cat > /usr/local/bin/knight <<EOF
#!/bin/sh
# knight list | reports | rename OLD NEW | floor "OLD NAME" "NEW NAME" | renames | admin NAME | ban NAME | unban NAME | password NAME | backup
set -a; . $CONF; set +a
exec runuser -u knight -- $DIR/node/bin/node --no-warnings $DIR/server.mjs "\${@:-help}"
EOF
  chmod 755 /usr/local/bin/knight
  systemctl daemon-reload; systemctl enable -q knight; systemctl restart knight
  for i in 1 2 3 4 5 6 7 8 9 10; do sleep 1; curl -fsS "http://127.0.0.1:$PORT/health" >/dev/null 2>&1 && break; [ "$i" = 10 ] && { echo "The server did not start:"; journalctl -u knight -n 20 --no-pager; exit 1; }; done
  cat > "$NGX/knight.conf" <<EOF
# Custom Floors for Chess: Adventures of the Knight
location ^~ /knight-api/ {
    access_log off;
    proxy_pass http://127.0.0.1:$PORT/;
    proxy_set_header X-Forwarded-For \$remote_addr;
    proxy_http_version 1.1;
    client_max_body_size 64k;
}
EOF
  link on
  for i in 1 2 3 4 5; do sleep 1; curl -fsS --max-time 5 "https://$SITE/knight-api/health" 2>/dev/null | grep -q true && { echo "All good. Custom Floors is online at https://$SITE/knight-api"; return; }; done
  echo "The server runs, but https://$SITE/knight-api/health does not answer yet. Send me what this prints:"; nginx -T 2>/dev/null | grep -nE "configuration file|server_name|listen|include" | head -40
}

# Puts one line into the website's https block, or takes it out. Keeps a copy, and puts it back if nginx complains.
link() {
  "$DIR/node/bin/node" - "$1" "$SITE" "$NGX/knight.conf" <<'EOF' || { echo "Couldn't add the line to nginx by itself. Put this inside the https server block of the website, then run: sudo systemctl reload nginx"; echo "    include $NGX/knight.conf;"; exit 1; }
const {execSync} = require('child_process'), fs = require('fs'), [, , how, site, inc] = process.argv;
const all = execSync('nginx -T 2>/dev/null', {maxBuffer: 5e7}).toString(), files = [...all.matchAll(/^# configuration file (.+):$/gm)].map(m => fs.realpathSync(m[1])), line = `    include ${inc};`;
const hide = s => s.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[^\n]*/g, m => m.replace(/[^\n]/g, ' '));   // brackets in comments and quotes don't count
let done = how === 'off' ? 1 : 0;
for (const f of new Set(files)) { if (f === inc || !fs.existsSync(f)) continue; const old = fs.readFileSync(f, 'utf8'); let s = old.split('\n').filter(l => l.trim() !== line.trim()).join('\n');
  if (how === 'on') { const h = hide(s), at = []; for (const m of h.matchAll(/\bserver\s*\{/g)) { let d = 0, i = m.index + m[0].length - 1; for (let j = i; j < h.length; j++) { if (h[j] === '{') d++; if (h[j] === '}' && !--d) { const b = h.slice(i, j), names = [...b.matchAll(/\bserver_name\s+([^;]+);/g)].flatMap(n => n[1].trim().split(/\s+/)); if (names.includes(site) && /\blisten\s+[^;]*(\b443\b|\bssl\b)/.test(b)) at.push(i + 1); break } } } for (const i of at.reverse()) { s = s.slice(0, i) + '\n' + line + s.slice(i); done++ } }
  if (s === old) continue; const keep = '/var/backups/nginx-before-knight' + f.replace(/\W+/g, '_'); if (how === 'on' && !fs.existsSync(keep)) { fs.mkdirSync('/var/backups', {recursive: true}); fs.writeFileSync(keep, old, {mode: 0o600}) } fs.writeFileSync(f, s);
  try { execSync('nginx -t', {stdio: 'pipe'}) } catch (e) { fs.writeFileSync(f, old); console.error(String(e.stderr)); process.exit(1) } }
if (!done) process.exit(1);
EOF
  if [ "$1" = off ]; then rm -f "$NGX/knight.conf"; fi
  systemctl reload nginx
}
main "$@"
