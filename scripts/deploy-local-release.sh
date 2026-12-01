#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
用法（在阿里云服务器本机执行，供 GitHub Self-Hosted Runner 或本机回滚使用）：
  DEPLOY_WEBROOT=/www/wwwroot/vnipanda.xyz bash scripts/deploy-local-release.sh deploy <dist.tar.gz 或 dist 目录>
  DEPLOY_WEBROOT=/www/wwwroot/vnipanda.xyz bash scripts/deploy-local-release.sh rollback <备份目录路径>
EOF
}

mode=${1:-}
source_arg=${2:-}
webroot="${DEPLOY_WEBROOT:-}"
webroot="${webroot%/}"

if [[ -z "$mode" || -z "$source_arg" ]]; then
  usage >&2
  exit 2
fi

if [[ -z "$webroot" ]]; then
  echo "错误：缺少 DEPLOY_WEBROOT 环境变量。" >&2
  exit 2
fi

if [[ "$webroot" != /* || "$webroot" == "/" ]]; then
  echo "错误：DEPLOY_WEBROOT 必须是非根目录的绝对路径：$webroot" >&2
  exit 2
fi

webroot_parent="$(dirname "$webroot")"
site_host="${DEPLOY_SITE_HOST:-vnipanda.xyz}"

case "$mode" in
  deploy)
    if [[ ! -f "$source_arg" && ! -d "$source_arg" ]]; then
      echo "错误：找不到待发布的产物包或目录：$source_arg" >&2
      exit 2
    fi
    slot=$(mktemp -d "${webroot_parent}/.site-release.XXXXXXXX")
    [[ "$slot" =~ ^${webroot_parent}/\.(site|hexo)-release\.[a-zA-Z0-9]{8}$ ]]
    if [[ -f "$source_arg" ]]; then
      tar --no-same-owner -xzf "$source_arg" -C "$slot"
    else
      cp -a -- "$source_arg"/. "$slot/"
    fi
    chmod 755 "$slot"
    find "$slot" -type d -exec chmod 755 {} +
    find "$slot" -type f -exec chmod 644 {} +
    ;;
  rollback)
    if [[ ! "$source_arg" =~ ^${webroot_parent}/\.(site|hexo)-release\.[a-zA-Z0-9]{8}$ ]]; then
      echo "错误：需要完整的备份目录路径（如 ${webroot_parent}/.site-release.XXXXXXXX）" >&2
      exit 2
    fi
    slot=$source_arg
    ;;
  *)
    usage >&2
    exit 2
    ;;
esac

exec 9>"$webroot_parent/.site-deploy.lock"
flock -x 9

if [[ ! -d "$webroot" || -L "$webroot" || ! -s "$webroot/index.html" ]]; then
  echo "错误：线上站点目录异常（必须为非符号链接目录且含 index.html）：$webroot" >&2
  exit 1
fi

if [[ ! -d "$slot" || -L "$slot" || ! -s "$slot/index.html" ]]; then
  echo "错误：待切换目录异常（缺少 index.html）：$slot" >&2
  exit 1
fi

if [[ "$mode" == rollback ]]; then
  test -f "$slot.rollback-ready"
else
  # 保留现有站点目录中的证书校验目录与宝塔配置文件
  for item in .well-known .user.ini; do
    if [[ -e "$webroot/$item" ]]; then
      cp -a -- "$webroot/$item" "$slot/"
    fi
  done
fi

exchange() {
  python3 - "$webroot" "$slot" <<'PY'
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
  curl --fail --silent --show-error --max-time 20 \
    --resolve "${site_host}:443:127.0.0.1" \
    "https://${site_host}${url}" | cmp -s - "$webroot/$file"
}

check_page / index.html
if [[ "$mode" == deploy ]]; then
  check_page /blog/ blog/index.html
  check_page /robots.txt robots.txt
  check_page /llms.txt llms.txt
  check_page /play/quan-jiao-jin-qu/index.html play/quan-jiao-jin-qu/index.html
  check_page /play/quan-ji-shang-qu/index.html play/quan-ji-shang-qu/index.html
  check_page /works/phonecase/index.html works/phonecase/index.html
fi

touch "$slot.rollback-ready"
trap - EXIT HUP INT TERM
echo "切换成功，上一版备份：$slot"
