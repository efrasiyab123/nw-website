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
        sh '''
          set -e

          if ! command -v docker >/dev/null 2>&1; then
            echo "ERROR: docker komutu bulunamadi. Jenkins calistigi ortama docker kurun veya docker socket baglayin."
            exit 1
          fi

          if ! docker info >/dev/null 2>&1; then
            echo "ERROR: Docker daemon erisimi yok. Jenkins container icin /var/run/docker.sock baglantisini kontrol edin."
            exit 1
          fi

          if [ -z "${DEPLOY_DATABASE_URL:-}" ]; then
            echo "ERROR: DEPLOY_DATABASE_URL tanimli degil."
            echo "Jenkins: Job veya ust folder -> Configure -> Environment variables (veya Pipeline properties)."
            echo "Ornek: DEPLOY_DATABASE_URL = postgresql://USER:PASS@HOST:5432/nw?schema=public"
            echo "Opsiyonel: CRM_PUBLIC_ORIGIN = https://crm.newworldemlak.com.tr"
            echo "SCM branch: main (veya master; main ile senkron tutun)."
            exit 1
          fi
          DEPLOY_DB="$DEPLOY_DATABASE_URL"

          CRM_ORIGIN="${CRM_PUBLIC_ORIGIN:-https://crm.newworldemlak.com.tr}"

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
