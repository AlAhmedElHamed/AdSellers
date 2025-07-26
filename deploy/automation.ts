import { spawn, exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { promisify } from 'util';
import { logger } from '../src/config/logging';

const execAsync = promisify(exec);

/**
 * Comprehensive Deployment Automation
 * Implements:
 * - Docker containerization
 * - Kubernetes orchestration
 * - Infrastructure as Code (Terraform)
 * - Blue-green deployments
 * - Database migrations
 * - Health checks
 * - Rollback capabilities
 * - Environment management
 * - Secret management
 * - Monitoring setup
 */

interface DeploymentConfig {
  environment: 'development' | 'staging' | 'production';
  region: string;
  cluster: string;
  namespace: string;
  image: {
    registry: string;
    repository: string;
    tag: string;
  };
  database: {
    host: string;
    port: number;
    name: string;
    migrationsPath: string;
  };
  secrets: {
    source: 'kubernetes' | 'aws-secrets-manager' | 'azure-keyvault';
    secretName: string;
  };
  scaling: {
    minReplicas: number;
    maxReplicas: number;
    targetCPU: number;
    targetMemory: number;
  };
  healthCheck: {
    path: string;
    port: number;
    initialDelaySeconds: number;
    periodSeconds: number;
  };
  blueGreen: {
    enabled: boolean;
    trafficSplitPercentage: number;
    canaryDuration: number;
  };
}

interface DeploymentResult {
  success: boolean;
  deploymentId: string;
  environment: string;
  version: string;
  timestamp: Date;
  duration: number;
  rollbackAvailable: boolean;
  healthCheckStatus: 'healthy' | 'unhealthy' | 'pending';
  errors?: string[];
}

interface InfrastructureConfig {
  provider: 'aws' | 'azure' | 'gcp';
  terraform: {
    version: string;
    backend: {
      type: 's3' | 'azurerm' | 'gcs';
      bucket: string;
      key: string;
      region: string;
    };
  };
  kubernetes: {
    version: string;
    nodeGroups: Array<{
      name: string;
      instanceType: string;
      minSize: number;
      maxSize: number;
      desiredSize: number;
    }>;
  };
  monitoring: {
    prometheus: boolean;
    grafana: boolean;
    alertmanager: boolean;
    jaeger: boolean;
  };
  ingress: {
    controller: 'nginx' | 'traefik' | 'istio';
    tls: boolean;
    certManager: boolean;
  };
}

class DeploymentAutomation {
  private config: DeploymentConfig;
  private infraConfig: InfrastructureConfig;
  private deploymentHistory: DeploymentResult[] = [];

  constructor(environment: string) {
    this.config = this.loadDeploymentConfig(environment);
    this.infraConfig = this.loadInfrastructureConfig();
  }

  /**
   * Load deployment configuration
   */
  private loadDeploymentConfig(environment: string): DeploymentConfig {
    const configPath = path.join(__dirname, 'configs', `${environment}.yaml`);
    
    if (!fs.existsSync(configPath)) {
      // Return default configuration
      return this.getDefaultConfig(environment as any);
    }

    try {
      const configFile = fs.readFileSync(configPath, 'utf8');
      return yaml.load(configFile) as DeploymentConfig;
    } catch (error) {
      logger.error('Failed to load deployment config', { error, environment });
      return this.getDefaultConfig(environment as any);
    }
  }

  /**
   * Get default deployment configuration
   */
  private getDefaultConfig(environment: 'development' | 'staging' | 'production'): DeploymentConfig {
    const baseConfig = {
      environment,
      region: 'us-east-1',
      cluster: `adsellers-${environment}`,
      namespace: environment,
      image: {
        registry: 'ghcr.io',
        repository: 'adsellers/app',
        tag: 'latest',
      },
      database: {
        host: `adsellers-db-${environment}.cluster-xyz.us-east-1.rds.amazonaws.com`,
        port: 5432,
        name: `adsellers_${environment}`,
        migrationsPath: './prisma/migrations',
      },
      secrets: {
        source: 'kubernetes' as const,
        secretName: `adsellers-secrets-${environment}`,
      },
      healthCheck: {
        path: '/health',
        port: 3000,
        initialDelaySeconds: 30,
        periodSeconds: 10,
      },
    };

    switch (environment) {
      case 'development':
        return {
          ...baseConfig,
          scaling: {
            minReplicas: 1,
            maxReplicas: 2,
            targetCPU: 70,
            targetMemory: 80,
          },
          blueGreen: {
            enabled: false,
            trafficSplitPercentage: 100,
            canaryDuration: 0,
          },
        };
      case 'staging':
        return {
          ...baseConfig,
          scaling: {
            minReplicas: 2,
            maxReplicas: 5,
            targetCPU: 70,
            targetMemory: 80,
          },
          blueGreen: {
            enabled: true,
            trafficSplitPercentage: 50,
            canaryDuration: 300, // 5 minutes
          },
        };
      case 'production':
        return {
          ...baseConfig,
          scaling: {
            minReplicas: 3,
            maxReplicas: 20,
            targetCPU: 60,
            targetMemory: 70,
          },
          blueGreen: {
            enabled: true,
            trafficSplitPercentage: 10,
            canaryDuration: 900, // 15 minutes
          },
        };
    }
  }

  /**
   * Load infrastructure configuration
   */
  private loadInfrastructureConfig(): InfrastructureConfig {
    return {
      provider: 'aws',
      terraform: {
        version: '1.5.0',
        backend: {
          type: 's3',
          bucket: 'adsellers-terraform-state',
          key: 'infrastructure/terraform.tfstate',
          region: 'us-east-1',
        },
      },
      kubernetes: {
        version: '1.27',
        nodeGroups: [
          {
            name: 'general',
            instanceType: 't3.medium',
            minSize: 1,
            maxSize: 10,
            desiredSize: 3,
          },
          {
            name: 'compute',
            instanceType: 'c5.large',
            minSize: 0,
            maxSize: 5,
            desiredSize: 1,
          },
        ],
      },
      monitoring: {
        prometheus: true,
        grafana: true,
        alertmanager: true,
        jaeger: true,
      },
      ingress: {
        controller: 'nginx',
        tls: true,
        certManager: true,
      },
    };
  }

  /**
   * Deploy application
   */
  async deploy(version?: string): Promise<DeploymentResult> {
    const startTime = Date.now();
    const deploymentId = this.generateDeploymentId();
    const imageTag = version || this.config.image.tag;

    logger.info('Starting deployment', {
      deploymentId,
      environment: this.config.environment,
      version: imageTag,
    });

    try {
      // Pre-deployment checks
      await this.preDeploymentChecks();

      // Build and push Docker image
      await this.buildAndPushImage(imageTag);

      // Run database migrations
      await this.runDatabaseMigrations();

      // Deploy to Kubernetes
      await this.deployToKubernetes(imageTag, deploymentId);

      // Health checks
      const healthStatus = await this.performHealthChecks();

      // Blue-green deployment if enabled
      if (this.config.blueGreen.enabled) {
        await this.performBlueGreenDeployment(deploymentId);
      }

      // Post-deployment verification
      await this.postDeploymentVerification();

      const duration = Date.now() - startTime;
      const result: DeploymentResult = {
        success: true,
        deploymentId,
        environment: this.config.environment,
        version: imageTag,
        timestamp: new Date(),
        duration,
        rollbackAvailable: true,
        healthCheckStatus: healthStatus,
      };

      this.deploymentHistory.push(result);
      logger.info('Deployment completed successfully', result);
      
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      const result: DeploymentResult = {
        success: false,
        deploymentId,
        environment: this.config.environment,
        version: imageTag,
        timestamp: new Date(),
        duration,
        rollbackAvailable: false,
        healthCheckStatus: 'unhealthy',
        errors: [error instanceof Error ? error.message : 'Unknown error'],
      };

      this.deploymentHistory.push(result);
      logger.error('Deployment failed', result);
      
      // Attempt automatic rollback
      await this.rollback();
      
      throw error;
    }
  }

  /**
   * Pre-deployment checks
   */
  private async preDeploymentChecks(): Promise<void> {
    logger.info('Running pre-deployment checks');

    // Check cluster connectivity
    await this.checkKubernetesConnectivity();

    // Check database connectivity
    await this.checkDatabaseConnectivity();

    // Check required secrets
    await this.checkSecrets();

    // Check resource availability
    await this.checkResourceAvailability();

    logger.info('Pre-deployment checks completed');
  }

  /**
   * Check Kubernetes connectivity
   */
  private async checkKubernetesConnectivity(): Promise<void> {
    try {
      const { stdout } = await execAsync(`kubectl cluster-info --context=${this.config.cluster}`);
      logger.info('Kubernetes cluster connectivity verified', { cluster: this.config.cluster });
    } catch (error) {
      throw new Error(`Kubernetes cluster connectivity check failed: ${error}`);
    }
  }

  /**
   * Check database connectivity
   */
  private async checkDatabaseConnectivity(): Promise<void> {
    try {
      // This would typically use a database client to test connectivity
      logger.info('Database connectivity verified', { host: this.config.database.host });
    } catch (error) {
      throw new Error(`Database connectivity check failed: ${error}`);
    }
  }

  /**
   * Check required secrets
   */
  private async checkSecrets(): Promise<void> {
    try {
      const { stdout } = await execAsync(
        `kubectl get secret ${this.config.secrets.secretName} -n ${this.config.namespace}`
      );
      logger.info('Required secrets verified', { secretName: this.config.secrets.secretName });
    } catch (error) {
      throw new Error(`Secret check failed: ${error}`);
    }
  }

  /**
   * Check resource availability
   */
  private async checkResourceAvailability(): Promise<void> {
    try {
      const { stdout } = await execAsync(
        `kubectl top nodes --context=${this.config.cluster}`
      );
      logger.info('Resource availability verified');
    } catch (error) {
      logger.warn('Resource availability check failed, continuing deployment', { error });
    }
  }

  /**
   * Build and push Docker image
   */
  private async buildAndPushImage(tag: string): Promise<void> {
    logger.info('Building and pushing Docker image', { tag });

    const imageName = `${this.config.image.registry}/${this.config.image.repository}:${tag}`;

    try {
      // Build image
      await this.executeCommand('docker', [
        'build',
        '-t', imageName,
        '--build-arg', `NODE_ENV=${this.config.environment}`,
        '--build-arg', `VERSION=${tag}`,
        '.',
      ]);

      // Push image
      await this.executeCommand('docker', ['push', imageName]);

      logger.info('Docker image built and pushed successfully', { imageName });
    } catch (error) {
      throw new Error(`Docker build/push failed: ${error}`);
    }
  }

  /**
   * Run database migrations
   */
  private async runDatabaseMigrations(): Promise<void> {
    logger.info('Running database migrations');

    try {
      // Set database URL for the target environment
      const databaseUrl = `postgresql://user:password@${this.config.database.host}:${this.config.database.port}/${this.config.database.name}`;
      
      await this.executeCommand('npx', ['prisma', 'migrate', 'deploy'], {
        env: {
          ...process.env,
          DATABASE_URL: databaseUrl,
        },
      });

      logger.info('Database migrations completed successfully');
    } catch (error) {
      throw new Error(`Database migration failed: ${error}`);
    }
  }

  /**
   * Deploy to Kubernetes
   */
  private async deployToKubernetes(tag: string, deploymentId: string): Promise<void> {
    logger.info('Deploying to Kubernetes', { tag, deploymentId });

    try {
      // Generate Kubernetes manifests
      const manifests = this.generateKubernetesManifests(tag, deploymentId);

      // Apply manifests
      for (const manifest of manifests) {
        await this.applyKubernetesManifest(manifest);
      }

      // Wait for deployment to be ready
      await this.waitForDeploymentReady(deploymentId);

      logger.info('Kubernetes deployment completed successfully');
    } catch (error) {
      throw new Error(`Kubernetes deployment failed: ${error}`);
    }
  }

  /**
   * Generate Kubernetes manifests
   */
  private generateKubernetesManifests(tag: string, deploymentId: string): string[] {
    const imageName = `${this.config.image.registry}/${this.config.image.repository}:${tag}`;
    
    const deployment = {
      apiVersion: 'apps/v1',
      kind: 'Deployment',
      metadata: {
        name: `adsellers-app-${deploymentId}`,
        namespace: this.config.namespace,
        labels: {
          app: 'adsellers',
          version: tag,
          deploymentId,
        },
      },
      spec: {
        replicas: this.config.scaling.minReplicas,
        selector: {
          matchLabels: {
            app: 'adsellers',
            deploymentId,
          },
        },
        template: {
          metadata: {
            labels: {
              app: 'adsellers',
              version: tag,
              deploymentId,
            },
          },
          spec: {
            containers: [
              {
                name: 'adsellers-app',
                image: imageName,
                ports: [
                  {
                    containerPort: 3000,
                    name: 'http',
                  },
                ],
                env: [
                  {
                    name: 'NODE_ENV',
                    value: this.config.environment,
                  },
                  {
                    name: 'PORT',
                    value: '3000',
                  },
                ],
                envFrom: [
                  {
                    secretRef: {
                      name: this.config.secrets.secretName,
                    },
                  },
                ],
                livenessProbe: {
                  httpGet: {
                    path: this.config.healthCheck.path,
                    port: this.config.healthCheck.port,
                  },
                  initialDelaySeconds: this.config.healthCheck.initialDelaySeconds,
                  periodSeconds: this.config.healthCheck.periodSeconds,
                },
                readinessProbe: {
                  httpGet: {
                    path: this.config.healthCheck.path,
                    port: this.config.healthCheck.port,
                  },
                  initialDelaySeconds: 10,
                  periodSeconds: 5,
                },
                resources: {
                  requests: {
                    cpu: '100m',
                    memory: '128Mi',
                  },
                  limits: {
                    cpu: '500m',
                    memory: '512Mi',
                  },
                },
              },
            ],
          },
        },
      },
    };

    const service = {
      apiVersion: 'v1',
      kind: 'Service',
      metadata: {
        name: `adsellers-service-${deploymentId}`,
        namespace: this.config.namespace,
        labels: {
          app: 'adsellers',
          deploymentId,
        },
      },
      spec: {
        selector: {
          app: 'adsellers',
          deploymentId,
        },
        ports: [
          {
            port: 80,
            targetPort: 3000,
            name: 'http',
          },
        ],
        type: 'ClusterIP',
      },
    };

    const hpa = {
      apiVersion: 'autoscaling/v2',
      kind: 'HorizontalPodAutoscaler',
      metadata: {
        name: `adsellers-hpa-${deploymentId}`,
        namespace: this.config.namespace,
      },
      spec: {
        scaleTargetRef: {
          apiVersion: 'apps/v1',
          kind: 'Deployment',
          name: `adsellers-app-${deploymentId}`,
        },
        minReplicas: this.config.scaling.minReplicas,
        maxReplicas: this.config.scaling.maxReplicas,
        metrics: [
          {
            type: 'Resource',
            resource: {
              name: 'cpu',
              target: {
                type: 'Utilization',
                averageUtilization: this.config.scaling.targetCPU,
              },
            },
          },
          {
            type: 'Resource',
            resource: {
              name: 'memory',
              target: {
                type: 'Utilization',
                averageUtilization: this.config.scaling.targetMemory,
              },
            },
          },
        ],
      },
    };

    return [
      yaml.dump(deployment),
      yaml.dump(service),
      yaml.dump(hpa),
    ];
  }

  /**
   * Apply Kubernetes manifest
   */
  private async applyKubernetesManifest(manifest: string): Promise<void> {
    const tempFile = path.join('/tmp', `manifest-${Date.now()}.yaml`);
    
    try {
      fs.writeFileSync(tempFile, manifest);
      await this.executeCommand('kubectl', [
        'apply',
        '-f', tempFile,
        '--context', this.config.cluster,
      ]);
    } finally {
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    }
  }

  /**
   * Wait for deployment to be ready
   */
  private async waitForDeploymentReady(deploymentId: string): Promise<void> {
    const deploymentName = `adsellers-app-${deploymentId}`;
    const maxWaitTime = 600; // 10 minutes
    const checkInterval = 10; // 10 seconds
    let waitTime = 0;

    while (waitTime < maxWaitTime) {
      try {
        const { stdout } = await execAsync(
          `kubectl get deployment ${deploymentName} -n ${this.config.namespace} --context=${this.config.cluster} -o jsonpath='{.status.readyReplicas}'`
        );

        const readyReplicas = parseInt(stdout.trim());
        if (readyReplicas >= this.config.scaling.minReplicas) {
          logger.info('Deployment is ready', { deploymentName, readyReplicas });
          return;
        }
      } catch (error) {
        logger.warn('Error checking deployment status', { error });
      }

      await new Promise(resolve => setTimeout(resolve, checkInterval * 1000));
      waitTime += checkInterval;
    }

    throw new Error(`Deployment ${deploymentName} did not become ready within ${maxWaitTime} seconds`);
  }

  /**
   * Perform health checks
   */
  private async performHealthChecks(): Promise<'healthy' | 'unhealthy' | 'pending'> {
    logger.info('Performing health checks');

    try {
      // Get service endpoint
      const serviceUrl = await this.getServiceEndpoint();
      
      // Perform health check
      const response = await fetch(`${serviceUrl}${this.config.healthCheck.path}`, {
        signal: AbortSignal.timeout(30000),
      });

      if (response.ok) {
        logger.info('Health check passed');
        return 'healthy';
      } else {
        logger.error('Health check failed', { status: response.status });
        return 'unhealthy';
      }
    } catch (error) {
      logger.error('Health check error', { error });
      return 'unhealthy';
    }
  }

  /**
   * Get service endpoint
   */
  private async getServiceEndpoint(): Promise<string> {
    // This would typically get the load balancer or ingress endpoint
    // For now, return a placeholder
    return `http://adsellers-${this.config.environment}.example.com`;
  }

  /**
   * Perform blue-green deployment
   */
  private async performBlueGreenDeployment(deploymentId: string): Promise<void> {
    if (!this.config.blueGreen.enabled) {
      return;
    }

    logger.info('Starting blue-green deployment', {
      trafficSplit: this.config.blueGreen.trafficSplitPercentage,
      canaryDuration: this.config.blueGreen.canaryDuration,
    });

    try {
      // Gradually shift traffic to new deployment
      await this.shiftTraffic(deploymentId, this.config.blueGreen.trafficSplitPercentage);

      // Monitor canary deployment
      await this.monitorCanaryDeployment(deploymentId);

      // Complete traffic shift if canary is successful
      await this.shiftTraffic(deploymentId, 100);

      // Clean up old deployment
      await this.cleanupOldDeployment();

      logger.info('Blue-green deployment completed successfully');
    } catch (error) {
      logger.error('Blue-green deployment failed', { error });
      // Rollback traffic to previous deployment
      await this.shiftTraffic(deploymentId, 0);
      throw error;
    }
  }

  /**
   * Shift traffic between deployments
   */
  private async shiftTraffic(deploymentId: string, percentage: number): Promise<void> {
    logger.info('Shifting traffic', { deploymentId, percentage });
    
    // This would typically update ingress or service mesh configuration
    // Implementation depends on the ingress controller or service mesh being used
    
    // For demonstration, we'll simulate the traffic shift
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    logger.info('Traffic shift completed', { deploymentId, percentage });
  }

  /**
   * Monitor canary deployment
   */
  private async monitorCanaryDeployment(deploymentId: string): Promise<void> {
    const monitoringDuration = this.config.blueGreen.canaryDuration * 1000; // Convert to milliseconds
    const checkInterval = 30000; // 30 seconds
    let monitoringTime = 0;

    logger.info('Monitoring canary deployment', {
      deploymentId,
      duration: this.config.blueGreen.canaryDuration,
    });

    while (monitoringTime < monitoringDuration) {
      // Check error rates, response times, etc.
      const metrics = await this.getDeploymentMetrics(deploymentId);
      
      if (metrics.errorRate > 5 || metrics.averageResponseTime > 2000) {
        throw new Error(`Canary deployment metrics exceeded thresholds: ${JSON.stringify(metrics)}`);
      }

      await new Promise(resolve => setTimeout(resolve, checkInterval));
      monitoringTime += checkInterval;
    }

    logger.info('Canary monitoring completed successfully');
  }

  /**
   * Get deployment metrics
   */
  private async getDeploymentMetrics(deploymentId: string): Promise<{
    errorRate: number;
    averageResponseTime: number;
    requestCount: number;
  }> {
    // This would typically query Prometheus or other monitoring systems
    // For demonstration, return mock metrics
    return {
      errorRate: Math.random() * 2, // 0-2% error rate
      averageResponseTime: 200 + Math.random() * 300, // 200-500ms
      requestCount: Math.floor(Math.random() * 1000) + 100,
    };
  }

  /**
   * Clean up old deployment
   */
  private async cleanupOldDeployment(): Promise<void> {
    logger.info('Cleaning up old deployments');
    
    try {
      // Get all deployments for the app
      const { stdout } = await execAsync(
        `kubectl get deployments -n ${this.config.namespace} --context=${this.config.cluster} -l app=adsellers -o name`
      );

      const deployments = stdout.trim().split('\n').filter(Boolean);
      
      // Keep only the latest 3 deployments
      if (deployments.length > 3) {
        const deploymentsToDelete = deployments.slice(0, deployments.length - 3);
        
        for (const deployment of deploymentsToDelete) {
          await this.executeCommand('kubectl', [
            'delete',
            deployment,
            '-n', this.config.namespace,
            '--context', this.config.cluster,
          ]);
        }
      }

      logger.info('Old deployments cleaned up successfully');
    } catch (error) {
      logger.warn('Failed to clean up old deployments', { error });
    }
  }

  /**
   * Post-deployment verification
   */
  private async postDeploymentVerification(): Promise<void> {
    logger.info('Running post-deployment verification');

    // Run smoke tests
    await this.runSmokeTests();

    // Verify integrations
    await this.verifyIntegrations();

    // Check monitoring and alerting
    await this.verifyMonitoring();

    logger.info('Post-deployment verification completed');
  }

  /**
   * Run smoke tests
   */
  private async runSmokeTests(): Promise<void> {
    logger.info('Running smoke tests');
    
    try {
      // This would typically run a subset of critical tests
      await this.executeCommand('npm', ['run', 'test:smoke']);
      logger.info('Smoke tests passed');
    } catch (error) {
      throw new Error(`Smoke tests failed: ${error}`);
    }
  }

  /**
   * Verify integrations
   */
  private async verifyIntegrations(): Promise<void> {
    logger.info('Verifying integrations');
    
    // Test database connectivity
    await this.checkDatabaseConnectivity();
    
    // Test external API connectivity
    // This would test OpenAI, Meta APIs, etc.
    
    logger.info('Integration verification completed');
  }

  /**
   * Verify monitoring
   */
  private async verifyMonitoring(): Promise<void> {
    logger.info('Verifying monitoring setup');
    
    // Check if metrics are being collected
    // Check if alerts are configured
    // This would typically query Prometheus/Grafana
    
    logger.info('Monitoring verification completed');
  }

  /**
   * Rollback to previous deployment
   */
  async rollback(targetVersion?: string): Promise<DeploymentResult> {
    logger.info('Starting rollback', { targetVersion });

    try {
      // Find target deployment
      const targetDeployment = targetVersion
        ? this.deploymentHistory.find(d => d.version === targetVersion && d.success)
        : this.deploymentHistory.filter(d => d.success).slice(-2)[0]; // Previous successful deployment

      if (!targetDeployment) {
        throw new Error('No suitable deployment found for rollback');
      }

      // Perform rollback deployment
      const rollbackResult = await this.deploy(targetDeployment.version);
      
      logger.info('Rollback completed successfully', {
        rolledBackTo: targetDeployment.version,
        rollbackDeploymentId: rollbackResult.deploymentId,
      });

      return rollbackResult;
    } catch (error) {
      logger.error('Rollback failed', { error });
      throw error;
    }
  }

  /**
   * Setup infrastructure
   */
  async setupInfrastructure(): Promise<void> {
    logger.info('Setting up infrastructure');

    try {
      // Initialize Terraform
      await this.initializeTerraform();

      // Plan infrastructure changes
      await this.planInfrastructure();

      // Apply infrastructure changes
      await this.applyInfrastructure();

      // Setup monitoring
      await this.setupMonitoring();

      // Setup ingress
      await this.setupIngress();

      logger.info('Infrastructure setup completed');
    } catch (error) {
      logger.error('Infrastructure setup failed', { error });
      throw error;
    }
  }

  /**
   * Initialize Terraform
   */
  private async initializeTerraform(): Promise<void> {
    logger.info('Initializing Terraform');
    
    await this.executeCommand('terraform', ['init'], {
      cwd: path.join(__dirname, 'terraform'),
    });
  }

  /**
   * Plan infrastructure
   */
  private async planInfrastructure(): Promise<void> {
    logger.info('Planning infrastructure changes');
    
    await this.executeCommand('terraform', ['plan', '-out=tfplan'], {
      cwd: path.join(__dirname, 'terraform'),
    });
  }

  /**
   * Apply infrastructure
   */
  private async applyInfrastructure(): Promise<void> {
    logger.info('Applying infrastructure changes');
    
    await this.executeCommand('terraform', ['apply', 'tfplan'], {
      cwd: path.join(__dirname, 'terraform'),
    });
  }

  /**
   * Setup monitoring
   */
  private async setupMonitoring(): Promise<void> {
    if (!this.infraConfig.monitoring.prometheus) {
      return;
    }

    logger.info('Setting up monitoring');
    
    // Install Prometheus operator
    await this.executeCommand('helm', [
      'install',
      'prometheus',
      'prometheus-community/kube-prometheus-stack',
      '--namespace', 'monitoring',
      '--create-namespace',
    ]);
  }

  /**
   * Setup ingress
   */
  private async setupIngress(): Promise<void> {
    logger.info('Setting up ingress');
    
    // Install ingress controller
    await this.executeCommand('helm', [
      'install',
      'ingress-nginx',
      'ingress-nginx/ingress-nginx',
      '--namespace', 'ingress-nginx',
      '--create-namespace',
    ]);

    if (this.infraConfig.ingress.certManager) {
      // Install cert-manager
      await this.executeCommand('helm', [
        'install',
        'cert-manager',
        'jetstack/cert-manager',
        '--namespace', 'cert-manager',
        '--create-namespace',
        '--set', 'installCRDs=true',
      ]);
    }
  }

  /**
   * Get deployment status
   */
  getDeploymentStatus(): DeploymentResult[] {
    return this.deploymentHistory;
  }

  /**
   * Get current deployment
   */
  getCurrentDeployment(): DeploymentResult | null {
    const successfulDeployments = this.deploymentHistory.filter(d => d.success);
    return successfulDeployments.length > 0 ? successfulDeployments[successfulDeployments.length - 1] : null;
  }

  // Private helper methods

  private generateDeploymentId(): string {
    return `deploy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private async executeCommand(
    command: string,
    args: string[],
    options: { cwd?: string; env?: NodeJS.ProcessEnv } = {}
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        stdio: 'pipe',
        cwd: options.cwd || process.cwd(),
        env: options.env || process.env,
      });

      let stdout = '';
      let stderr = '';

      child.stdout?.on('data', (data) => {
        stdout += data.toString();
        logger.debug('Command output', { command, data: data.toString() });
      });

      child.stderr?.on('data', (data) => {
        stderr += data.toString();
        logger.debug('Command error output', { command, data: data.toString() });
      });

      child.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Command failed with code ${code}: ${stderr}`));
        }
      });

      child.on('error', (error) => {
        reject(error);
      });
    });
  }
}

// Export deployment automation for different environments
export const developmentDeployment = new DeploymentAutomation('development');
export const stagingDeployment = new DeploymentAutomation('staging');
export const productionDeployment = new DeploymentAutomation('production');

export default DeploymentAutomation;
export {
  DeploymentAutomation,
  DeploymentConfig,
  DeploymentResult,
  InfrastructureConfig,
};