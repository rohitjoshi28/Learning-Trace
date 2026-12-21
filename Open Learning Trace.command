#!/bin/zsh
cd -- "${0:A:h}" || exit 1
fail() {
  echo "$1"
  read -r '?Press Return to close.'
  exit 1
}
command -v python3 >/dev/null 2>&1 || fail "Python 3 is required to start Learning Trace. Install Python 3 and open this file again."
port=8080
while ! python3 -c 'import socket,sys; s=socket.socket(); s.bind(("127.0.0.1",int(sys.argv[1]))); s.close()' "$port" 2>/dev/null; do
  (( port++ ))
  (( port <= 8099 )) || fail "No available local port between 8080 and 8099."
done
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
