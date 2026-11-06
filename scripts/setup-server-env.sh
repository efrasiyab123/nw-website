#!/bin/sh
# Sunucuda bir kez calistirin (Jenkins agent / deploy host).
# nwcrm .env dosyasindan nw-website uretim .env uretir. Sifre repoya gitmez.
set -e

TARGET="${1:-/opt/nw-website/.env}"
CRM_ENV="${2:-}"

if [ -z "$CRM_ENV" ]; then
  for p in \
    /etc/nwcrm/production.env \
    /var/jenkins_home/workspace/Nw-crm/.env \
    /var/jenkins_home/workspace/nwcrm/.env \
    ./nwcrm/.env \
    ../nwcrm/.env
  do
    if [ -f "$p" ]; then
      CRM_ENV="$p"
      break
    fi
  done
fi

if [ -z "$CRM_ENV" ] || [ ! -f "$CRM_ENV" ]; then
  echo "nwcrm .env bulunamadi. Kullanim:"
  echo "  sh scripts/setup-server-env.sh /opt/nw-website/.env /path/to/nwcrm/.env"
  exit 1
fi

DB=$(grep -E '^DATABASE_URL=' "$CRM_ENV" | tail -1 | cut -d= -f2- | tr -d '\r' | sed -e 's/^["'\'']//' -e 's/["'\'']$//')
CRM_ORIGIN=$(grep -E '^CRM_PUBLIC_ORIGIN=' "$CRM_ENV" 2>/dev/null | tail -1 | cut -d= -f2- | tr -d '\r' | sed -e 's/^["'\'']//' -e 's/["'\'']$//' || true)
CRM_ORIGIN="${CRM_ORIGIN:-https://crm.newworldemlak.com.tr}"

if [ -z "$DB" ]; then
  echo "CRM_ENV icinde DATABASE_URL yok: $CRM_ENV"
  exit 1
fi

case "$DB" in
  *@46.224.211.72:*)
    echo "UYARI: $CRM_ENV eski veritabani sunucusunu (46.224.211.72) gosteriyor; yeni sunucu 10.10.10.44 (nwcrm_user)."
    ;;
esac
echo "Kaynak: $CRM_ENV"

mkdir -p "$(dirname "$TARGET")"
umask 077
printf '%s\n' "DATABASE_URL=\"$DB\"" "CRM_PUBLIC_ORIGIN=\"$CRM_ORIGIN\"" >"$TARGET"
chmod 600 "$TARGET" 2>/dev/null || true
echo "Yazildi: $TARGET"
echo "Jenkins tekrar derleyin (Nw-website -> Simdi derle)."
