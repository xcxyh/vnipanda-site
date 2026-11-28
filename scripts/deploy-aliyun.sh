#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

target=root@47.113.195.7
ssh_args=(-o BatchMode=yes)
if [[ -n ${SSH_KEY:-} ]]; then ssh_args+=(-i "$SSH_KEY"); fi
mode=${1:-deploy}
case "$mode" in
  deploy)
    [[ $# -le 1 ]]
    node scripts/verify-build.mjs
    # A unique sibling on the same filesystem becomes the backup after exchange.
    slot=$(ssh "${ssh_args[@]}" "$target" 'mktemp -d /www/wwwroot/.hexo-release.XXXXXXXX')
    [[ "$slot" =~ ^/www/wwwroot/\.hexo-release\.[a-zA-Z0-9]{8}$ ]]
    COPYFILE_DISABLE=1 tar -C dist -czf - . | ssh "${ssh_args[@]}" "$target" "tar --no-same-owner -xzf - -C '$slot' && chmod 755 '$slot'"
    ;;
  rollback)
    [[ $# == 2 && "$2" =~ ^/www/wwwroot/\.hexo-release\.[a-zA-Z0-9]{8}$ ]] || { echo '需要完整的备份目录路径' >&2; exit 2; }
    slot=$2
    ;;
  *) echo 'deploy-aliyun.sh [deploy | rollback <备份目录>]' >&2; exit 2 ;;
esac

ssh "${ssh_args[@]}" "$target" bash -s -- "$slot" "$mode" <<'REMOTE'
set -euo pipefail
live=/www/wwwroot/hexo
slot=$1
mode=$2
exec 9>/www/wwwroot/.hexo-deploy.lock
flock -x 9
[[ -d "$live" && ! -L "$live" && -d "$slot" && ! -L "$slot" && -s "$slot/index.html" && -s "$live/index.html" ]]
if [[ "$mode" == rollback ]]; then
  test -f "$slot.rollback-ready"
else
  # BaoTa may keep ACME challenges and per-site PHP settings in the docroot.
  for item in .well-known .user.ini; do
    if [[ -e "$live/$item" ]]; then cp -a -- "$live/$item" "$slot/"; fi
  done
fi
exchange() {
  python3 - "$live" "$slot" <<'PY'
import ctypes, os, sys
libc = ctypes.CDLL(None, use_errno=True)
if libc.renameat2(-100, os.fsencode(sys.argv[1]), -100, os.fsencode(sys.argv[2]), 2):
    error = ctypes.get_errno()
    raise OSError(error, os.strerror(error))
PY
}
exchange
# An interrupted or failed health check restores the previous webroot.
trap 'exchange' EXIT
trap 'exit 1' HUP INT TERM
check_page() {
  local url=$1 file=$2
  curl --fail --silent --show-error --max-time 20 --resolve vnipanda.xyz:443:127.0.0.1 "https://vnipanda.xyz$url" | cmp -s - "$live/$file"
}
check_page / index.html
if [[ "$mode" == deploy ]]; then
  check_page /blog/ blog/index.html
  check_page /play/quan-jiao-jin-qu/index.html play/quan-jiao-jin-qu/index.html
  check_page /play/quan-ji-shang-qu/index.html play/quan-ji-shang-qu/index.html
  check_page /works/phonecase/index.html works/phonecase/index.html
fi
touch "$slot.rollback-ready"
trap - EXIT HUP INT TERM
echo "切换成功，上一版备份：$slot"
REMOTE
