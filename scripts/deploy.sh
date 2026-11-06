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

# Tasinmis (artik yanit vermeyen) veritabani sunuculari: bu adresleri gosteren kaynaklar atlanir.
is_retired_db() {
  case "$1" in
    *@46.224.211.72:*|*@46.224.211.72/*) return 0 ;;
  esac
  return 1
}

# Aday degeri kabul eder; bossa veya eski sunucuysa reddeder.
try_db() {
  _cand=$1
  _src=$2
  [ -n "$DEPLOY_DB" ] && return 0
  [ -n "$_cand" ] || return 1
  if is_retired_db "$_cand"; then
    echo "Atlandi (eski veritabani sunucusu 46.224.211.72): $_src"
    return 1
  fi
  DEPLOY_DB=$_cand
  ENV_SOURCE=$_src
}

# 1) Jenkins'te acikca verilen deger
try_db "${DEPLOY_DATABASE_URL:-}" "DEPLOY_DATABASE_URL Jenkins env" || true
if [ -n "${DEPLOY_ENV_FILE:-}" ]; then
  try_db "$(read_env_var DATABASE_URL "$DEPLOY_ENV_FILE" 2>/dev/null || true)" "DATABASE_URL $DEPLOY_ENV_FILE" || true
fi

# 2) Calisan CRM konteyneri: site her zaman CRM ile ayni veritabanini kullanir.
if [ -z "$DEPLOY_DB" ]; then
  CRM_CONTAINER_DB=$(docker inspect c_nwcrm --format '{{range .Config.Env}}{{println .}}{{end}}' 2>/dev/null \
    | grep '^DATABASE_URL=' | tail -1 | cut -d= -f2- | tr -d '\r' | sed -e 's/^"//' -e 's/"$//' || true)
  try_db "$CRM_CONTAINER_DB" "DATABASE_URL c_nwcrm konteyneri" || true
fi

# 3) Sunucudaki dosyalar
for CANDIDATE in   /opt/nw-website/.env   /etc/nw-website/.env   /etc/nwcrm/production.env   /var/jenkins_home/workspace/nwcrm/.env   /var/jenkins_home/workspace/Nw-crm/.env   .env
do
  [ -n "$DEPLOY_DB" ] && break
  [ -f "$CANDIDATE" ] || continue
  try_db "$(read_env_var DATABASE_URL "$CANDIDATE" 2>/dev/null || true)" "DATABASE_URL $CANDIDATE" || true
done

if [ -z "$DEPLOY_DB" ]; then
  echo "ERROR: Gecerli uretim veritabani baglantisi bulunamadi."
  echo "c_nwcrm konteyneri okunamadi ve dosyalarda yeni sunucu (10.10.10.44) adresi yok."
  echo "Jenkins job ortamina DEPLOY_DATABASE_URL ekleyin (CRM ile ayni DATABASE_URL)."
  exit 1
fi

echo "Deploy DB kaynagi: $ENV_SOURCE"
echo "Deploy DB sunucusu: $(printf '%s' "$DEPLOY_DB" | sed -E 's#^[^@]*@##; s#/.*##')"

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
