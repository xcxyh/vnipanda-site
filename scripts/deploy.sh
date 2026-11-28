#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

DEFAULT_SSH_KEY="/Users/xiongmac/Downloads/xiongMac.pem"
SSH_KEY_PATH="${SSH_KEY:-$DEFAULT_SSH_KEY}"
export ASTRO_TELEMETRY_DISABLED=1

usage() {
  cat <<'EOF'
用法：
  bash scripts/deploy.sh                        # 类型检查 -> 构建校验 -> 原子发布到阿里云
  bash scripts/deploy.sh --skip-check           # 跳过 astro check，直接构建校验并发布
  bash scripts/deploy.sh rollback <备份目录>     # 回滚到服务器上保留的历史备份目录
  SSH_KEY=/path/to/key.pem bash scripts/deploy.sh
EOF
}

resolve_ssh_key() {
  if [[ -n "$SSH_KEY_PATH" && -f "$SSH_KEY_PATH" ]]; then
    export SSH_KEY="$SSH_KEY_PATH"
    return
  fi

  if [[ -n "${SSH_KEY:-}" ]]; then
    echo "错误：指定的 SSH_KEY 不存在：$SSH_KEY" >&2
    exit 1
  fi

  echo "提示：未找到默认密钥 $DEFAULT_SSH_KEY，将回退使用系统 SSH agent / ~/.ssh/config。" >&2
  unset SSH_KEY
}

case "${1:-deploy}" in
  -h|--help|help)
    usage
    exit 0
    ;;
  rollback)
    if [[ $# -ne 2 ]]; then
      echo "错误：回滚需要传入完整的服务器备份目录路径，例如：" >&2
      echo "  bash scripts/deploy.sh rollback /www/wwwroot/.hexo-release.XXXXXXXX" >&2
      exit 2
    fi
    resolve_ssh_key
    exec bash scripts/deploy-aliyun.sh rollback "$2"
    ;;
  deploy|--skip-check)
    skip_check=0
    if [[ "${1:-}" == "--skip-check" ]]; then
      skip_check=1
    elif [[ $# -gt 1 ]]; then
      usage >&2
      exit 2
    fi

    resolve_ssh_key

    if [[ "$skip_check" -eq 0 ]]; then
      echo "==> 1/3 类型检查 (npm run check)"
      npm run check
    fi

    echo "==> 2/3 生产构建与产物校验 (npm run verify)"
    npm run verify

    echo "==> 3/3 原子发布到阿里云 (https://vnipanda.xyz/)"
    bash scripts/deploy-aliyun.sh deploy

    echo "发布完成：https://vnipanda.xyz/"
    ;;
  *)
    usage >&2
    exit 2
    ;;
esac
