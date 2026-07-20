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
        // Inline bash/heredoc Jenkins dash'te kiriliyor; ayri POSIX script kullan.
        sh 'chmod +x scripts/deploy.sh && sh scripts/deploy.sh'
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
