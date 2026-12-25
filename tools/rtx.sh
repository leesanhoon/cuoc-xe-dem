#!/bin/bash
# tools/rtx.sh <cổng web trên máy chủ> <lệnh...> — mở Chrome trên máy có card đồ hoạ, chạy lệnh với CDP trỏ tới đó, rồi đóng Chrome.
set -u
port=$1; shift; H=~/.hermes/skills/creative/browser-game-prototyping/scripts; D=~/.hermes/skills/devops/lan-host-ssh-access/scripts
pw() { timeout 90 ssh -n gamepc "powershell -NoProfile -ExecutionPolicy Bypass -File $*" | tr -d '\r'; }
scp -q $H/webgame-chrome.ps1 $H/gamepc-presence.ps1 $D/lockpc.ps1 $D/screenoff.ps1 gamepc: || { echo 'không tới được máy nhà'; exit 2; }
pw lockpc.ps1; r=$(pw webgame-chrome.ps1 start); echo "chrome: $r"; case "$r" in *READY*) ;; *) exit 3;; esac
tun=; trap 'kill $tun 2>/dev/null; pw webgame-chrome.ps1 stop' EXIT
pw screenoff.ps1
ssh -N -o ExitOnForwardFailure=yes -L 19333:127.0.0.1:9333 -R $port:127.0.0.1:$port gamepc & tun=$!
for i in $(seq 20); do curl -s -m 2 http://127.0.0.1:19333/json/version >/dev/null && break; sleep .5; done
CDP=http://127.0.0.1:19333 "$@"
