#!/usr/bin/env ts-node

import { execSync } from 'child_process'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { logger } from '../src/utils/logger'

interface DeploymentConfig {
  environment: 'staging' | 'production'
  region: string
  instanceType: string
  autoScaling: {
    min: number
    max: number
    target: number
  }
  database: {
    instanceClass: string
    multiAZ: boolean
    backupRetention: number
  }
  monitoring: {
    enabled: boolean
    alerting: boolean
  }
  security: {
    waf: boolean
    ssl: boolean
    encryption: boolean
  }
}

class ProductionDeployment {
  private config: DeploymentConfig
  private projectRoot: string

  constructor(environment: 'staging' | 'production') {
    this.projectRoot = process.cwd()
    this.config = this.loadDeploymentConfig(environment)
  }

  private loadDeploymentConfig(environment: 'staging' | 'production'): DeploymentConfig {
    const configPath = join(this.projectRoot, 'config', `deploy-${environment}.json`)
    
    if (!existsSync(configPath)) {
      logger.warn(`Deployment config not found at ${configPath}, using defaults`)
      return this.getDefaultConfig(environment)
    }

    try {
      const configContent = readFileSync(configPath, 'utf8')
      return JSON.parse(configContent)
    } catch (error) {
      logger.error('Failed to parse deployment config, using defaults', { error })
      return this.getDefaultConfig(environment)
    }
  }

  private getDefaultConfig(environment: 'staging' | 'production'): DeploymentConfig {
    const baseConfig = {
      environment,
      region: 'us-east-1',
      monitoring: {
        enabled: true,
        alerting: true
      },
      security: {
        waf: true,
        ssl: true,
        encryption: true
      }
    }

    if (environment === 'production') {
      return {
        ...baseConfig,
        instanceType: 't3.large',
        autoScaling: {
          min: 2,
          max: 10,
          target: 4
        },
        database: {
          instanceClass: 'db.r5.xlarge',
          multiAZ: true,
          backupRetention: 30
        }
      }
    } else {
      return {
        ...baseConfig,
        instanceType: 't3.medium',
        autoScaling: {
          min: 1,
          max: 3,
          target: 2
        },
        database: {
          instanceClass: 'db.t3.medium',
          multiAZ: false,
          backupRetention: 7
        }
      }
    }
  }

  async deploy(): Promise<void> {
    try {
      logger.info(`Starting ${this.config.environment} deployment...`)

      // Pre-deployment checks
      await this.runPreDeploymentChecks()

      // Build and optimize application
      await this.buildApplication()

      // Run security scans
      await this.runSecurityScans()

      // Database migrations
      await this.runDatabaseMigrations()

      // Deploy infrastructure
      await this.deployInfrastructure()

      // Deploy application
      await this.deployApplication()

      // Run post-deployment tests
      await this.runPostDeploymentTests()

      // Setup monitoring and alerting
      await this.setupMonitoring()

      logger.info(`${this.config.environment} deployment completed successfully!`)
    } catch (error) {
      logger.error('Deployment failed', { error })
      await this.rollback()
      throw error
    }
  }

  private async runPreDeploymentChecks(): Promise<void> {
    logger.info('Running pre-deployment checks...')

    // Check environment variables
    this.validateEnvironmentVariables()

    // Check dependencies
    this.checkDependencies()

    // Run linting
    this.runLinting()

    // Run unit tests
    await this.runUnitTests()

    // Check database connectivity
    await this.checkDatabaseConnectivity()

    logger.info('Pre-deployment checks completed')
  }

  private validateEnvironmentVariables(): void {
    const requiredEnvVars = [
      'DATABASE_URL',
      'JWT_SECRET',
      'OPENAI_API_KEY',
      'FACEBOOK_APP_ID',
      'FACEBOOK_APP_SECRET',
      'GOOGLE_ADS_CLIENT_ID',
      'GOOGLE_ADS_CLIENT_SECRET',
      'REDIS_URL',
      'AWS_ACCESS_KEY_ID',
      'AWS_SECRET_ACCESS_KEY'
    ]

    const missingVars = requiredEnvVars.filter(varName => !process.env[varName])

    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`)
    }

    // Validate JWT secret strength
    const jwtSecret = process.env.JWT_SECRET!
    if (jwtSecret.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters long')
    }

    logger.info('Environment variables validated')
  }

  private checkDependencies(): void {
    logger.info('Checking dependencies...')

    try {
      // Check for security vulnerabilities
      execSync('npm audit --audit-level=high', { stdio: 'pipe' })
      logger.info('No high-severity vulnerabilities found')
    } catch (error) {
      logger.warn('Security vulnerabilities detected, please review npm audit output')
      // In production, you might want to fail the deployment here
      if (this.config.environment === 'production') {
        throw new Error('Security vulnerabilities must be resolved before production deployment')
      }
    }

    // Check for outdated dependencies
    try {
      const outdated = execSync('npm outdated --json', { stdio: 'pipe' }).toString()
      const outdatedPackages = JSON.parse(outdated || '{}')
      
      if (Object.keys(outdatedPackages).length > 0) {
        logger.warn('Outdated packages detected', { packages: Object.keys(outdatedPackages) })
      }
    } catch (error) {
      // npm outdated returns non-zero exit code when packages are outdated
      logger.info('Some packages may be outdated, consider updating')
    }
  }

  private runLinting(): void {
    logger.info('Running code linting...')

    try {
      execSync('npm run lint', { stdio: 'pipe' })
      logger.info('Linting passed')
    } catch (error) {
      throw new Error('Linting failed. Please fix code quality issues before deployment.')
    }
  }

  private async runUnitTests(): Promise<void> {
    logger.info('Running unit tests...')

    try {
      execSync('npm run test:unit', { stdio: 'pipe' })
      logger.info('Unit tests passed')
    } catch (error) {
      throw new Error('Unit tests failed. Please fix failing tests before deployment.')
    }
  }

  private async checkDatabaseConnectivity(): Promise<void> {
    logger.info('Checking database connectivity...')

    try {
      execSync('npx prisma db pull --preview-feature', { stdio: 'pipe' })
      logger.info('Database connectivity verified')
    } catch (error) {
      throw new Error('Cannot connect to database. Please check DATABASE_URL and database availability.')
    }
  }

  private async buildApplication(): Promise<void> {
    logger.info('Building application...')

    // Build backend
    execSync('npm run build', { stdio: 'inherit' })

    // Build frontend
    execSync('cd frontend && npm run build', { stdio: 'inherit' })

    // Optimize images and assets
    await this.optimizeAssets()

    logger.info('Application build completed')
  }

  private async optimizeAssets(): Promise<void> {
    logger.info('Optimizing assets...')

    try {
      // Compress images
      if (existsSync('frontend/dist/assets')) {
        execSync('npx imagemin frontend/dist/assets/**/*.{jpg,jpeg,png} --out-dir=frontend/dist/assets/optimized', { stdio: 'pipe' })
      }

      // Generate service worker for caching
      if (existsSync('frontend/dist')) {
        execSync('npx workbox generateSW workbox-config.js', { stdio: 'pipe' })
      }

      logger.info('Asset optimization completed')
    } catch (error) {
      logger.warn('Asset optimization failed, continuing deployment', { error })
    }
  }

  private async runSecurityScans(): Promise<void> {
    logger.info('Running security scans...')

    // Run dependency security scan
    try {
      execSync('npm audit --audit-level=moderate', { stdio: 'pipe' })
    } catch (error) {
      if (this.config.environment === 'production') {
        throw new Error('Security vulnerabilities detected. Please resolve before production deployment.')
      }
      logger.warn('Security vulnerabilities detected in staging environment')
    }

    // Run SAST (Static Application Security Testing)
    await this.runStaticSecurityAnalysis()

    logger.info('Security scans completed')
  }

  private async runStaticSecurityAnalysis(): Promise<void> {
    try {
      // Run ESLint security rules
      execSync('npx eslint . --ext .ts,.js,.vue --config .eslintrc.security.js', { stdio: 'pipe' })
      
      // Run Semgrep for security patterns
      if (this.commandExists('semgrep')) {
        execSync('semgrep --config=auto src/', { stdio: 'pipe' })
      }
      
      logger.info('Static security analysis completed')
    } catch (error) {
      logger.warn('Static security analysis found issues', { error })
      if (this.config.environment === 'production') {
        throw new Error('Security issues must be resolved before production deployment')
      }
    }
  }

  private commandExists(command: string): boolean {
    try {
      execSync(`which ${command}`, { stdio: 'pipe' })
      return true
    } catch {
      return false
    }
  }

  private async runDatabaseMigrations(): Promise<void> {
    logger.info('Running database migrations...')

    try {
      // Generate Prisma client
      execSync('npx prisma generate', { stdio: 'inherit' })

      // Run migrations
      execSync('npx prisma migrate deploy', { stdio: 'inherit' })

      // Seed database if needed
      if (this.config.environment === 'staging') {
        execSync('npx prisma db seed', { stdio: 'inherit' })
      }

      logger.info('Database migrations completed')
    } catch (error) {
      throw new Error('Database migration failed. Please check migration scripts and database connectivity.')
    }
  }

  private async deployInfrastructure(): Promise<void> {
    logger.info('Deploying infrastructure...')

    // Generate Terraform/CloudFormation configuration
    await this.generateInfrastructureConfig()

    // Deploy infrastructure
    if (this.commandExists('terraform')) {
      await this.deployWithTerraform()
    } else if (this.commandExists('aws')) {
      await this.deployWithCloudFormation()
    } else {
      logger.warn('No infrastructure deployment tool found, skipping infrastructure deployment')
    }

    logger.info('Infrastructure deployment completed')
  }

  private async generateInfrastructureConfig(): Promise<void> {
    const terraformConfig = `
# Auto-generated Terraform configuration for ${this.config.environment}

terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "${this.config.region}"
}

# VPC Configuration
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name        = "adsellers-${this.config.environment}-vpc"
    Environment = "${this.config.environment}"
  }
}

# Internet Gateway
resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id

  tags = {
    Name        = "adsellers-${this.config.environment}-igw"
    Environment = "${this.config.environment}"
  }
}

# Public Subnets
resource "aws_subnet" "public" {
  count = 2
  
  vpc_id                  = aws_vpc.main.id
  cidr_block              = "10.0.\${count.index + 1}.0/24"
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = true

  tags = {
    Name        = "adsellers-${this.config.environment}-public-\${count.index + 1}"
    Environment = "${this.config.environment}"
  }
}

# Private Subnets
resource "aws_subnet" "private" {
  count = 2
  
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.\${count.index + 10}.0/24"
  availability_zone = data.aws_availability_zones.available.names[count.index]

  tags = {
    Name        = "adsellers-${this.config.environment}-private-\${count.index + 1}"
    Environment = "${this.config.environment}"
  }
}

# Application Load Balancer
resource "aws_lb" "main" {
  name               = "adsellers-${this.config.environment}-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = aws_subnet.public[*].id

  enable_deletion_protection = ${this.config.environment === 'production'}

  tags = {
    Environment = "${this.config.environment}"
  }
}

# ECS Cluster
resource "aws_ecs_cluster" "main" {
  name = "adsellers-${this.config.environment}"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }

  tags = {
    Environment = "${this.config.environment}"
  }
}

# RDS Database
resource "aws_db_instance" "main" {
  identifier = "adsellers-${this.config.environment}-db"
  
  engine         = "postgres"
  engine_version = "15.4"
  instance_class = "${this.config.database.instanceClass}"
  
  allocated_storage     = 100
  max_allocated_storage = 1000
  storage_encrypted     = true
  
  db_name  = "adsellers"
  username = "adsellers"
  password = var.db_password
  
  vpc_security_group_ids = [aws_security_group.rds.id]
  db_subnet_group_name   = aws_db_subnet_group.main.name
  
  backup_retention_period = ${this.config.database.backupRetention}
  backup_window          = "03:00-04:00"
  maintenance_window     = "sun:04:00-sun:05:00"
  
  multi_az = ${this.config.database.multiAZ}
  
  skip_final_snapshot = ${this.config.environment !== 'production'}
  
  tags = {
    Environment = "${this.config.environment}"
  }
}

# Redis Cache
resource "aws_elasticache_subnet_group" "main" {
  name       = "adsellers-${this.config.environment}-cache-subnet"
  subnet_ids = aws_subnet.private[*].id
}

resource "aws_elasticache_replication_group" "main" {
  replication_group_id       = "adsellers-${this.config.environment}-redis"
  description                = "Redis cache for AdSellers ${this.config.environment}"
  
  node_type          = "cache.t3.micro"
  port               = 6379
  parameter_group_name = "default.redis7"
  
  num_cache_clusters = ${this.config.environment === 'production' ? 2 : 1}
  
  subnet_group_name  = aws_elasticache_subnet_group.main.name
  security_group_ids = [aws_security_group.redis.id]
  
  at_rest_encryption_enabled = true
  transit_encryption_enabled = true
  
  tags = {
    Environment = "${this.config.environment}"
  }
}

data "aws_availability_zones" "available" {
  state = "available"
}

variable "db_password" {
  description = "Database password"
  type        = string
  sensitive   = true
}
`

    writeFileSync(join(this.projectRoot, 'infrastructure', 'main.tf'), terraformConfig)
    logger.info('Infrastructure configuration generated')
  }

  private async deployWithTerraform(): Promise<void> {
    logger.info('Deploying with Terraform...')

    const infraDir = join(this.projectRoot, 'infrastructure')
    
    try {
      // Initialize Terraform
      execSync('terraform init', { cwd: infraDir, stdio: 'inherit' })
      
      // Plan deployment
      execSync('terraform plan', { cwd: infraDir, stdio: 'inherit' })
      
      // Apply deployment
      execSync('terraform apply -auto-approve', { cwd: infraDir, stdio: 'inherit' })
      
      logger.info('Terraform deployment completed')
    } catch (error) {
      throw new Error('Terraform deployment failed')
    }
  }

  private async deployWithCloudFormation(): Promise<void> {
    logger.info('Deploying with CloudFormation...')
    // CloudFormation deployment logic would go here
    logger.info('CloudFormation deployment completed')
  }

  private async deployApplication(): Promise<void> {
    logger.info('Deploying application...')

    // Build and push Docker images
    await this.buildAndPushDockerImages()

    // Update ECS service
    await this.updateECSService()

    // Deploy frontend to CDN
    await this.deployFrontendToCDN()

    logger.info('Application deployment completed')
  }

  private async buildAndPushDockerImages(): Promise<void> {
    logger.info('Building and pushing Docker images...')

    const imageTag = `${this.config.environment}-${Date.now()}`
    const ecrRegistry = process.env.ECR_REGISTRY || 'your-account.dkr.ecr.us-east-1.amazonaws.com'

    try {
      // Build backend image
      execSync(`docker build -t adsellers-backend:${imageTag} .`, { stdio: 'inherit' })
      execSync(`docker tag adsellers-backend:${imageTag} ${ecrRegistry}/adsellers-backend:${imageTag}`, { stdio: 'inherit' })
      execSync(`docker push ${ecrRegistry}/adsellers-backend:${imageTag}`, { stdio: 'inherit' })

      // Update task definition with new image
      await this.updateTaskDefinition(imageTag)

      logger.info('Docker images built and pushed successfully')
    } catch (error) {
      throw new Error('Failed to build and push Docker images')
    }
  }

  private async updateTaskDefinition(imageTag: string): Promise<void> {
    const taskDefinition = {
      family: `adsellers-${this.config.environment}`,
      networkMode: 'awsvpc',
      requiresCompatibilities: ['FARGATE'],
      cpu: '1024',
      memory: '2048',
      executionRoleArn: `arn:aws:iam::${process.env.AWS_ACCOUNT_ID}:role/ecsTaskExecutionRole`,
      taskRoleArn: `arn:aws:iam::${process.env.AWS_ACCOUNT_ID}:role/ecsTaskRole`,
      containerDefinitions: [
        {
          name: 'adsellers-backend',
          image: `${process.env.ECR_REGISTRY}/adsellers-backend:${imageTag}`,
          portMappings: [
            {
              containerPort: 5000,
              protocol: 'tcp'
            }
          ],
          environment: [
            { name: 'NODE_ENV', value: this.config.environment },
            { name: 'PORT', value: '5000' }
          ],
          secrets: [
            { name: 'DATABASE_URL', valueFrom: `arn:aws:ssm:${this.config.region}:${process.env.AWS_ACCOUNT_ID}:parameter/adsellers/${this.config.environment}/database-url` },
            { name: 'JWT_SECRET', valueFrom: `arn:aws:ssm:${this.config.region}:${process.env.AWS_ACCOUNT_ID}:parameter/adsellers/${this.config.environment}/jwt-secret` }
          ],
          logConfiguration: {
            logDriver: 'awslogs',
            options: {
              'awslogs-group': `/ecs/adsellers-${this.config.environment}`,
              'awslogs-region': this.config.region,
              'awslogs-stream-prefix': 'ecs'
            }
          },
          healthCheck: {
            command: ['CMD-SHELL', 'curl -f http://localhost:5000/health || exit 1'],
            interval: 30,
            timeout: 5,
            retries: 3,
            startPeriod: 60
          }
        }
      ]
    }

    writeFileSync(
      join(this.projectRoot, 'infrastructure', 'task-definition.json'),
      JSON.stringify(taskDefinition, null, 2)
    )
  }

  private async updateECSService(): Promise<void> {
    logger.info('Updating ECS service...')

    try {
      // Register new task definition
      execSync(
        `aws ecs register-task-definition --cli-input-json file://infrastructure/task-definition.json`,
        { stdio: 'inherit' }
      )

      // Update service
      execSync(
        `aws ecs update-service --cluster adsellers-${this.config.environment} --service adsellers-${this.config.environment} --task-definition adsellers-${this.config.environment}`,
        { stdio: 'inherit' }
      )

      // Wait for deployment to complete
      execSync(
        `aws ecs wait services-stable --cluster adsellers-${this.config.environment} --services adsellers-${this.config.environment}`,
        { stdio: 'inherit' }
      )

      logger.info('ECS service updated successfully')
    } catch (error) {
      throw new Error('Failed to update ECS service')
    }
  }

  private async deployFrontendToCDN(): Promise<void> {
    logger.info('Deploying frontend to CDN...')

    try {
      // Sync frontend build to S3
      execSync(
        `aws s3 sync frontend/dist/ s3://adsellers-${this.config.environment}-frontend --delete`,
        { stdio: 'inherit' }
      )

      // Invalidate CloudFront cache
      execSync(
        `aws cloudfront create-invalidation --distribution-id ${process.env.CLOUDFRONT_DISTRIBUTION_ID} --paths "/*"`,
        { stdio: 'inherit' }
      )

      logger.info('Frontend deployed to CDN successfully')
    } catch (error) {
      throw new Error('Failed to deploy frontend to CDN')
    }
  }

  private async runPostDeploymentTests(): Promise<void> {
    logger.info('Running post-deployment tests...')

    // Wait for services to be ready
    await this.waitForServicesReady()

    // Run integration tests against deployed environment
    await this.runIntegrationTests()

    // Run smoke tests
    await this.runSmokeTests()

    logger.info('Post-deployment tests completed')
  }

  private async waitForServicesReady(): Promise<void> {
    logger.info('Waiting for services to be ready...')

    const maxRetries = 30
    const retryInterval = 10000 // 10 seconds

    for (let i = 0; i < maxRetries; i++) {
      try {
        const healthCheckUrl = `https://api-${this.config.environment}.adsellers.com/health`
        execSync(`curl -f ${healthCheckUrl}`, { stdio: 'pipe' })
        logger.info('Services are ready')
        return
      } catch (error) {
        logger.info(`Waiting for services... (${i + 1}/${maxRetries})`)
        await new Promise(resolve => setTimeout(resolve, retryInterval))
      }
    }

    throw new Error('Services did not become ready within the expected time')
  }

  private async runIntegrationTests(): Promise<void> {
    try {
      execSync(`npm run test:integration:${this.config.environment}`, { stdio: 'inherit' })
      logger.info('Integration tests passed')
    } catch (error) {
      throw new Error('Integration tests failed')
    }
  }

  private async runSmokeTests(): Promise<void> {
    try {
      execSync(`npm run test:smoke:${this.config.environment}`, { stdio: 'inherit' })
      logger.info('Smoke tests passed')
    } catch (error) {
      throw new Error('Smoke tests failed')
    }
  }

  private async setupMonitoring(): Promise<void> {
    if (!this.config.monitoring.enabled) {
      logger.info('Monitoring disabled, skipping setup')
      return
    }

    logger.info('Setting up monitoring and alerting...')

    // Setup CloudWatch dashboards
    await this.setupCloudWatchDashboards()

    // Setup alerting
    if (this.config.monitoring.alerting) {
      await this.setupAlerting()
    }

    // Setup log aggregation
    await this.setupLogAggregation()

    logger.info('Monitoring setup completed')
  }

  private async setupCloudWatchDashboards(): Promise<void> {
    const dashboardConfig = {
      widgets: [
        {
          type: 'metric',
          properties: {
            metrics: [
              ['AWS/ECS', 'CPUUtilization', 'ServiceName', `adsellers-${this.config.environment}`],
              ['AWS/ECS', 'MemoryUtilization', 'ServiceName', `adsellers-${this.config.environment}`]
            ],
            period: 300,
            stat: 'Average',
            region: this.config.region,
            title: 'ECS Resource Utilization'
          }
        },
        {
          type: 'metric',
          properties: {
            metrics: [
              ['AWS/ApplicationELB', 'RequestCount', 'LoadBalancer', `adsellers-${this.config.environment}-alb`],
              ['AWS/ApplicationELB', 'TargetResponseTime', 'LoadBalancer', `adsellers-${this.config.environment}-alb`]
            ],
            period: 300,
            stat: 'Sum',
            region: this.config.region,
            title: 'Application Load Balancer Metrics'
          }
        }
      ]
    }

    writeFileSync(
      join(this.projectRoot, 'infrastructure', 'dashboard.json'),
      JSON.stringify(dashboardConfig, null, 2)
    )

    try {
      execSync(
        `aws cloudwatch put-dashboard --dashboard-name "AdSellers-${this.config.environment}" --dashboard-body file://infrastructure/dashboard.json`,
        { stdio: 'inherit' }
      )
      logger.info('CloudWatch dashboard created')
    } catch (error) {
      logger.warn('Failed to create CloudWatch dashboard', { error })
    }
  }

  private async setupAlerting(): Promise<void> {
    // Setup SNS topic for alerts
    try {
      execSync(
        `aws sns create-topic --name adsellers-${this.config.environment}-alerts`,
        { stdio: 'inherit' }
      )

      // Create CloudWatch alarms
      const alarms = [
        {
          name: `adsellers-${this.config.environment}-high-cpu`,
          metric: 'CPUUtilization',
          threshold: 80,
          comparison: 'GreaterThanThreshold'
        },
        {
          name: `adsellers-${this.config.environment}-high-memory`,
          metric: 'MemoryUtilization',
          threshold: 85,
          comparison: 'GreaterThanThreshold'
        },
        {
          name: `adsellers-${this.config.environment}-high-response-time`,
          metric: 'TargetResponseTime',
          threshold: 2,
          comparison: 'GreaterThanThreshold'
        }
      ]

      for (const alarm of alarms) {
        execSync(
          `aws cloudwatch put-metric-alarm --alarm-name "${alarm.name}" --alarm-description "${alarm.name}" --metric-name "${alarm.metric}" --namespace "AWS/ECS" --statistic Average --period 300 --threshold ${alarm.threshold} --comparison-operator ${alarm.comparison} --evaluation-periods 2`,
          { stdio: 'inherit' }
        )
      }

      logger.info('Alerting setup completed')
    } catch (error) {
      logger.warn('Failed to setup alerting', { error })
    }
  }

  private async setupLogAggregation(): Promise<void> {
    try {
      // Create CloudWatch log group
      execSync(
        `aws logs create-log-group --log-group-name "/ecs/adsellers-${this.config.environment}"`,
        { stdio: 'pipe' }
      )

      // Set retention policy
      execSync(
        `aws logs put-retention-policy --log-group-name "/ecs/adsellers-${this.config.environment}" --retention-in-days ${this.config.environment === 'production' ? 30 : 7}`,
        { stdio: 'pipe' }
      )

      logger.info('Log aggregation setup completed')
    } catch (error) {
      logger.warn('Failed to setup log aggregation', { error })
    }
  }

  private async rollback(): Promise<void> {
    logger.warn('Starting rollback procedure...')

    try {
      // Rollback to previous ECS task definition
      const previousTaskDef = await this.getPreviousTaskDefinition()
      if (previousTaskDef) {
        execSync(
          `aws ecs update-service --cluster adsellers-${this.config.environment} --service adsellers-${this.config.environment} --task-definition ${previousTaskDef}`,
          { stdio: 'inherit' }
        )
        logger.info('Rolled back to previous task definition')
      }

      // Rollback database migrations if needed
      await this.rollbackDatabaseMigrations()

      logger.info('Rollback completed')
    } catch (error) {
      logger.error('Rollback failed', { error })
    }
  }

  private async getPreviousTaskDefinition(): Promise<string | null> {
    try {
      const result = execSync(
        `aws ecs list-task-definitions --family-prefix adsellers-${this.config.environment} --status ACTIVE --sort DESC --max-items 2`,
        { stdio: 'pipe' }
      ).toString()
      
      const taskDefs = JSON.parse(result).taskDefinitionArns
      return taskDefs.length > 1 ? taskDefs[1] : null
    } catch (error) {
      logger.error('Failed to get previous task definition', { error })
      return null
    }
  }

  private async rollbackDatabaseMigrations(): Promise<void> {
    // This would implement database migration rollback logic
    logger.info('Database migration rollback not implemented')
  }
}

// CLI interface
if (require.main === module) {
  const environment = process.argv[2] as 'staging' | 'production'
  
  if (!environment || !['staging', 'production'].includes(environment)) {
    console.error('Usage: ts-node scripts/production-deploy.ts <staging|production>')
    process.exit(1)
  }

  const deployment = new ProductionDeployment(environment)
  
  deployment.deploy()
    .then(() => {
      logger.info('Deployment completed successfully!')
      process.exit(0)
    })
    .catch((error) => {
      logger.error('Deployment failed', { error })
      process.exit(1)
    })
}

export { ProductionDeployment }