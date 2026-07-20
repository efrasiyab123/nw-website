pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  environment {
    NODE_VERSION = '20.19.0'
    NODE_HOME = "${WORKSPACE}/.node"
    PATH = "${WORKSPACE}/.node/bin:${env.PATH}"
    // Yerel CI Postgres (Jenkins agentta yoksa job/folder ortaminda BUILD_DATABASE_URL ile ezin).
    BUILD_DATABASE_URL = 'postgresql://postgres:postgres@127.0.0.1:5432/nw_website_ci?schema=public'
    // Uretim DATABASE_URL asla repoda tutulmaz. Job veya folder ortaminda DEPLOY_DATABASE_URL tanimlayin.
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Bootstrap Node') {
      steps {
        sh '''
          set -e
          if [ ! -x "$NODE_HOME/bin/node" ]; then
            rm -rf "$NODE_HOME"
            mkdir -p "$NODE_HOME"
            curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-linux-x64.tar.gz" \
              | tar -xz --strip-components=1 -C "$NODE_HOME"
          fi
          node -v
          npm -v
        '''
      }
    }

    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }

    stage('Prisma generate') {
      steps {
        sh 'npx prisma generate'
      }
    }

    stage('Build') {
      steps {
        sh 'DATABASE_URL="$BUILD_DATABASE_URL" NODE_ENV=production npm run build'
      }
    }

    stage('Deploy') {
      steps {
        sh '''bash -e <<'DEPLOY_SCRIPT_END'
          set -e

          if ! command -v docker >/dev/null 2>&1; then
            echo "ERROR: docker komutu bulunamadi. Jenkins calistigi ortama docker kurun veya docker socket baglayin."
            exit 1
          fi

          if ! docker info >/dev/null 2>&1; then
            echo "ERROR: Docker daemon erisimi yok. Jenkins container icin /var/run/docker.sock baglantisini kontrol edin."
            exit 1
          fi

          read_env_var() {
            local key="$1"
            local file="$2"
            local line val
            [ -f "$file" ] || return 1
            line=$(grep -E "^${key}=" "$file" | tail -1) || return 1
            val=${line#*=}
            val=$(printf '%s' "$val" | tr -d '\r' | sed -e 's/^["'\'' ]*//' -e 's/["'\'' ]*$//')
            [ -n "$val" ] || return 1
            printf '%s' "$val"
          }

          DEPLOY_DB=""
          ENV_SOURCE=""
          if [ -n "${DEPLOY_DATABASE_URL:-}" ]; then
            DEPLOY_DB="$DEPLOY_DATABASE_URL"
            ENV_SOURCE="DEPLOY_DATABASE_URL (Jenkins env)"
          elif [ -n "${DEPLOY_ENV_FILE:-}" ]; then
            if DEPLOY_DB=$(read_env_var DATABASE_URL "$DEPLOY_ENV_FILE"); then
              ENV_SOURCE="DATABASE_URL ($DEPLOY_ENV_FILE)"
            fi
          fi

          if [ -z "$DEPLOY_DB" ]; then
            for CANDIDATE in \
              /opt/nw-website/.env \
              /etc/nw-website/.env \
              /var/jenkins_home/workspace/nwcrm/.env \
              /var/jenkins_home/workspace/Nw-crm/.env \
              .env
            do
              if [ -f "$CANDIDATE" ] && DEPLOY_DB=$(read_env_var DATABASE_URL "$CANDIDATE"); then
                ENV_SOURCE="DATABASE_URL ($CANDIDATE)"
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
            echo "  sudo chown jenkins:jenkins /opt/nw-website/.env   # veya jenkins kullaniciniz"
            echo "Alternatif: Jenkins DEPLOY_DATABASE_URL veya DEPLOY_ENV_FILE=/path/to/.env"
            exit 1
          fi
          echo "Deploy DB kaynagi: $ENV_SOURCE"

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

          cat > .env <<EOF
DATABASE_URL="$DEPLOY_DB"
CRM_PUBLIC_ORIGIN="$CRM_ORIGIN"
EOF

          echo "CRM_PUBLIC_ORIGIN (deploy)=$CRM_ORIGIN"

          # Veritabani semasi nwcrm tarafindan yonetilir; burada db push yok (nw-form ile ayni compose akisi).
          docker compose down || true
          docker compose build --no-cache
          docker compose up -d --force-recreate
          docker compose ps
DEPLOY_SCRIPT_END
'''
      }
    }
  }

  post {
    success {
      echo 'nw-website pipeline completed successfully.'
    }
    failure {
      echo 'nw-website pipeline failed. DEPLOY_DATABASE_URL, CRM_PUBLIC_ORIGIN veya Docker bridge_network kontrol edin.'
    }
  }
}
