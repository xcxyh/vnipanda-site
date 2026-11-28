#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
export ASTRO_TELEMETRY_DISABLED=1

usage() {
  cat <<'EOF'
用法：
  bash scripts/deploy.sh                        # 类型检查 -> 构建校验 -> 原子发布
  bash scripts/deploy.sh --skip-check           # 跳过 astro check，直接构建校验并发布
  bash scripts/deploy.sh rollback <备份目录>     # 回滚到服务器上保留的历史备份目录

配置方式（任选其一）：
  1. 在仓库根目录创建 .env.deploy.local（参考 .env.deploy.example，已被 .gitignore 忽略）
  2. 直接通过环境变量传入：
     DEPLOY_HOST=<server> DEPLOY_USER=root DEPLOY_WEBROOT=<webroot> SSH_KEY=<key.pem> bash scripts/deploy.sh
EOF
}

case "${1:-deploy}" in
  -h|--help|help)
    usage
    exit 0
    ;;
  rollback)
    if [[ $# -ne 2 ]]; then
      echo "错误：回滚需要传入完整的服务器备份目录路径，例如：" >&2
      echo "  bash scripts/deploy.sh rollback /path/to/.site-release.XXXXXXXX" >&2
      exit 2
    fi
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

    if [[ "$skip_check" -eq 0 ]]; then
      echo "==> 1/3 类型检查 (npm run check)"
      npm run check
    fi

    echo "==> 2/3 生产构建与产物校验 (npm run verify)"
    npm run verify

    echo "==> 3/3 原子发布到线上站点 (https://vnipanda.xyz/)"
    bash scripts/deploy-aliyun.sh deploy

    echo "发布完成：https://vnipanda.xyz/"
    ;;
  *)
    usage >&2
    exit 2
    ;;
esac
