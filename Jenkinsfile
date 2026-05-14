pipeline {
  agent any
  options {
    timestamps()
    disableConcurrentBuilds(abortPrevious: true)
  }
  environment {
    NPM_CONFIG_LOGLEVEL = 'warn'
    // Jenkins’te Pipeline / Folder ortamında tanımlayın veya Credentials Binding ile enjekte edin:
    // DATABASE_URL, CRM_PUBLIC_ORIGIN
  }
  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }
    stage('Dependencies') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Prisma generate') {
      steps {
        sh 'npx prisma generate'
      }
    }
    stage('Next build') {
      steps {
        sh 'npm run build'
      }
    }
    stage('Docker image (opsiyonel)') {
      when {
        expression { return fileExists('Dockerfile') }
      }
      steps {
        echo 'Örnek: docker build --build-arg DATABASE_URL=$DATABASE_URL -t nw-website:$BUILD_NUMBER .'
        echo 'DATABASE_URL yalnızca prisma generate içindir; çalışma anında konteynere env verin.'
      }
    }
  }
  post {
    success {
      echo 'Build tamam: .next artefaktı veya imaj deploy adımına taşınabilir.'
    }
    failure {
      echo 'Build başarısız: DATABASE_URL ve CRM_PUBLIC_ORIGIN ortam değişkenlerini kontrol edin.'
    }
  }
}
