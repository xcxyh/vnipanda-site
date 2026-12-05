#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# 如有本地私有部署配置（已被 .gitignore 忽略），仅填充未显式传入的环境变量
if [[ -f .env.deploy.local ]]; then
  while IFS='=' read -r key val; do
    [[ -z "$key" || "$key" == \#* ]] && continue
    val="${val%\"}"
    val="${val#\"}"
    val="${val%\'}"
    val="${val#\'}"
    if [[ -z "${!key:-}" ]]; then
      export "$key=$val"
    fi
  done < .env.deploy.local
fi

host="${DEPLOY_HOST:-}"
user="${DEPLOY_USER:-root}"
webroot="${DEPLOY_WEBROOT:-}"
webroot="${webroot%/}"

if [[ -z "$host" || -z "$webroot" ]]; then
  echo "错误：缺少 DEPLOY_HOST 或 DEPLOY_WEBROOT。请配置环境变量或创建 .env.deploy.local（参见 .env.deploy.example）。" >&2
  exit 2
fi

if [[ "$webroot" != /* || "$webroot" == "/" ]]; then
  echo "错误：DEPLOY_WEBROOT 必须是非根目录的绝对路径：$webroot" >&2
  exit 2
fi

webroot_parent="$(dirname "$webroot")"
target="${user}@${host}"
ssh_args=(-o BatchMode=yes)
if [[ -n ${SSH_KEY:-} ]]; then ssh_args+=(-i "$SSH_KEY"); fi

upload_release() {
  local slot=$1
  if command -v rsync >/dev/null 2>&1 && ssh "${ssh_args[@]}" "$target" 'command -v rsync >/dev/null 2>&1'; then
    local ssh_cmd="ssh -o BatchMode=yes"
    if [[ -n ${SSH_KEY:-} ]]; then
      ssh_cmd+=" -i $(printf '%q' "$SSH_KEY")"
    fi
    echo "使用增量 rsync (--checksum --link-dest) 同步变更文件..."
    rsync -az --checksum --no-owner --no-group --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r --stats \
      --link-dest="$webroot" \
      -e "$ssh_cmd" \
      dist/ "${target}:${slot}/"
    ssh "${ssh_args[@]}" "$target" "chmod 755 '$slot'"
  else
    echo "未检测到 rsync，回退使用 tar 全量上传..."
    COPYFILE_DISABLE=1 tar -C dist -czf - . | ssh "${ssh_args[@]}" "$target" "tar --no-same-owner -xzf - -C '$slot' && chmod 755 '$slot'"
  fi
}

mode=${1:-deploy}
case "$mode" in
  deploy)
    [[ $# -le 1 ]]
    node scripts/verify-build.mjs
    # 在同一文件系统父目录下创建临时目录，原子交换后即成为上一版备份
    slot=$(ssh "${ssh_args[@]}" "$target" "mktemp -d '${webroot_parent}/.site-release.XXXXXXXX'")
    [[ "$slot" =~ ^${webroot_parent}/\.(site|hexo)-release\.[a-zA-Z0-9]{8}$ ]]
    upload_release "$slot"
    ;;
  rollback)
    [[ $# == 2 && "$2" =~ ^${webroot_parent}/\.(site|hexo)-release\.[a-zA-Z0-9]{8}$ ]] || { echo '需要完整的备份目录路径' >&2; exit 2; }
    slot=$2
    ;;
  *) echo 'deploy-aliyun.sh [deploy | rollback <备份目录>]' >&2; exit 2 ;;
esac

ssh "${ssh_args[@]}" "$target" bash -s -- "$webroot" "$webroot_parent" "$slot" "$mode" <<'REMOTE'
set -euo pipefail
live=$1
parent=$2
slot=$3
mode=$4
exec 9>"$parent/.site-deploy.lock"
flock -x 9
[[ -d "$live" && ! -L "$live" && -d "$slot" && ! -L "$slot" && -s "$slot/index.html" && -s "$live/index.html" ]]
if [[ "$mode" == rollback ]]; then
  test -f "$slot.rollback-ready"
else
  # 保留现有站点目录中的证书校验目录与宝塔配置文件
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
# 若后续健康校验失败或中断，自动换回上一版目录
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
  check_page /play/quan-chuan-qi-lai/index.html play/quan-chuan-qi-lai/index.html
  check_page /works/mini-games/index.html works/mini-games/index.html
fi
touch "$slot.rollback-ready"
trap - EXIT HUP INT TERM
echo "切换成功，上一版备份：$slot"
REMOTE
