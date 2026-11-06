#!/bin/sh
# nw-website production deploy — POSIX sh (dash uyumlu)
set -e

read_env_var() {
  _key=$1
  _file=$2
  [ -f "$_file" ] || return 1
  _line=$(grep -E "^${_key}=" "$_file" | tail -1) || return 1
  _val=${_line#*=}
  _val=$(printf '%s' "$_val" | tr -d '\r' | sed -e 's/^"//' -e "s/^'//" -e 's/"$//' -e "s/'$//" -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')
  [ -n "$_val" ] || return 1
  printf '%s' "$_val"
}

if ! command -v docker >/dev/null 2>&1; then
  echo "ERROR: docker komutu bulunamadi. Jenkins calistigi ortama docker kurun veya docker socket baglayin."
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo "ERROR: Docker daemon erisimi yok. Jenkins container icin /var/run/docker.sock baglantisini kontrol edin."
  exit 1
fi

DEPLOY_DB=""
ENV_SOURCE=""

if [ -n "${DEPLOY_DATABASE_URL:-}" ]; then
  DEPLOY_DB="$DEPLOY_DATABASE_URL"
  ENV_SOURCE="DEPLOY_DATABASE_URL Jenkins env"
elif [ -n "${DEPLOY_ENV_FILE:-}" ]; then
  if DEPLOY_DB=$(read_env_var DATABASE_URL "$DEPLOY_ENV_FILE"); then
    ENV_SOURCE="DATABASE_URL $DEPLOY_ENV_FILE"
  fi
fi

if [ -z "$DEPLOY_DB" ]; then
  for CANDIDATE in \
    /opt/nw-website/.env \
    /etc/nw-website/.env \
    /etc/nwcrm/production.env \
    /var/jenkins_home/workspace/nwcrm/.env \
    /var/jenkins_home/workspace/Nw-crm/.env \
    .env
  do
    if [ -f "$CANDIDATE" ] && DEPLOY_DB=$(read_env_var DATABASE_URL "$CANDIDATE"); then
      ENV_SOURCE="DATABASE_URL $CANDIDATE"
      echo "Deploy DB dosyadan okundu: $CANDIDATE"
      break
    fi
  done
fi

if [ -z "$DEPLOY_DB" ]; then
  echo "ERROR: Uretim veritabani baglantisi bulunamadi."
  echo "Sunucuda bir kez olusturun (nwcrm .env ile ayni DATABASE_URL):"
  echo "  sudo mkdir -p /opt/nw-website"
  echo "  sudo cp /path/to/nwcrm/.env /opt/nw-website/.env"
  echo "  sudo chown jenkins:jenkins /opt/nw-website/.env"
  echo "Alternatif: Jenkins DEPLOY_DATABASE_URL veya DEPLOY_ENV_FILE=/path/to/.env"
  exit 1
fi

echo "Deploy DB kaynagi: $ENV_SOURCE"
case "$DEPLOY_DB" in
  *@46.224.211.72:*)
    echo "ERROR: $ENV_SOURCE eski veritabani sunucusunu (46.224.211.72) gosteriyor; bu sunucu artik yanit vermiyor."
    echo "Duzeltmek icin: sudo sh scripts/setup-server-env.sh /opt/nw-website/.env /etc/nwcrm/production.env"
    exit 1
    ;;
esac

CRM_ORIGIN="${CRM_PUBLIC_ORIGIN:-}"
if [ -z "$CRM_ORIGIN" ] && [ -n "${DEPLOY_ENV_FILE:-}" ]; then
  CRM_ORIGIN=$(read_env_var CRM_PUBLIC_ORIGIN "$DEPLOY_ENV_FILE" 2>/dev/null || true)
fi
if [ -z "$CRM_ORIGIN" ] && [ -f /opt/nw-website/.env ]; then
  CRM_ORIGIN=$(read_env_var CRM_PUBLIC_ORIGIN /opt/nw-website/.env 2>/dev/null || true)
fi
if [ -z "$CRM_ORIGIN" ] && [ -f .env ]; then
  CRM_ORIGIN=$(read_env_var CRM_PUBLIC_ORIGIN .env 2>/dev/null || true)
fi
CRM_ORIGIN="${CRM_ORIGIN:-https://crm.newworldemlak.com.tr}"

{
  printf 'DATABASE_URL="%s"\n' "$DEPLOY_DB"
  printf 'CRM_PUBLIC_ORIGIN="%s"\n' "$CRM_ORIGIN"
} > .env

echo "CRM_PUBLIC_ORIGIN deploy=$CRM_ORIGIN"

docker compose down || true
docker compose build --no-cache
docker compose up -d --force-recreate
docker compose ps
