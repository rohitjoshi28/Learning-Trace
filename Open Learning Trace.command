#!/bin/zsh
cd -- "${0:A:h}" || exit 1
fail() {
  echo "$1"
  read -r '?Press Return to close.'
  exit 1
}
command -v python3 >/dev/null 2>&1 || fail "Python 3 is required to start Learning Trace. Install Python 3 and open this file again."
port=8080
# Always the same port: saved progress belongs to this exact address.
python3 -c 'import socket; s=socket.socket(); s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1); s.bind(("127.0.0.1",8080))' 2>/dev/null || fail "Port 8080 is busy. Close the other Learning Trace window (or the app using 8080), then try again."
url="http://127.0.0.1:${port}/"
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$PWD" &
server=$!
trap 'kill "$server" 2>/dev/null' EXIT
trap 'exit 0' INT TERM
ready=0
for attempt in {1..50}; do
  kill -0 "$server" 2>/dev/null || break
  if python3 -c 'import urllib.request,sys; urllib.request.urlopen(sys.argv[1],timeout=1).close()' "$url" 2>/dev/null; then
    ready=1
    break
  fi
  sleep 0.1
done
(( ready )) || fail "Learning Trace could not start. Check that Python 3 is working and try again."
echo "Learning Trace is available at $url"
echo "Keep this window open while using Learning Trace. Press Control-C to stop."
open -a 'Google Chrome' "$url" 2>/dev/null || open "$url"
wait "$server"
