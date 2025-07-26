# Infrastructure Setup Guide

This guide covers the complete infrastructure setup for deploying AdSellers to production using AWS, Kubernetes, and Terraform.

## 🏗️ Infrastructure Overview

### Architecture Components
- **Compute**: Amazon EKS (Kubernetes)
- **Database**: Amazon RDS (PostgreSQL)
- **Cache**: Amazon ElastiCache (Redis)
- **Storage**: Amazon S3
- **Load Balancer**: Application Load Balancer (ALB)
- **DNS**: Route 53
- **SSL**: AWS Certificate Manager (ACM)
- **Monitoring**: CloudWatch + Custom APM
- **Secrets**: AWS Secrets Manager
- **CI/CD**: GitHub Actions

### Infrastructure as Code
All infrastructure is defined using Terraform for reproducible deployments.

## 🛠️ Prerequisites

### Required Tools
```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Install Terraform
wget https://releases.hashicorp.com/terraform/1.6.0/terraform_1.6.0_linux_amd64.zip
unzip terraform_1.6.0_linux_amd64.zip
sudo mv terraform /usr/local/bin/

# Install kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# Install Helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
```

### AWS Account Setup
1. **Create AWS Account** with appropriate billing setup
2. **Create IAM User** with programmatic access
3. **Attach Policies**:
   - `AmazonEKSClusterPolicy`
   - `AmazonEKSWorkerNodePolicy`
   - `AmazonEKS_CNI_Policy`
   - `AmazonEC2ContainerRegistryReadOnly`
   - `AmazonRDSFullAccess`
   - `AmazonElastiCacheFullAccess`
   - `AmazonS3FullAccess`
   - `AmazonRoute53FullAccess`
   - `AWSCertificateManagerFullAccess`
   - `SecretsManagerReadWrite`

4. **Configure AWS CLI**:
```bash
aws configure
# AWS Access Key ID: YOUR_ACCESS_KEY
# AWS Secret Access Key: YOUR_SECRET_KEY
# Default region name: us-east-1
# Default output format: json
```

## 🚀 Deployment Steps

### Step 1: Prepare Terraform Variables

```bash
cd infrastructure/terraform
cp terraform.tfvars.example terraform.tfvars
```

**Edit terraform.tfvars:**
```hcl
# General Configuration
environment = "production"
region = "us-east-1"
domain_name = "adsellers.com"

# VPC Configuration
vpc_cidr = "10.0.0.0/16"
public_subnet_cidrs = ["10.0.1.0/24", "10.0.2.0/24"]
private_subnet_cidrs = ["10.0.10.0/24", "10.0.20.0/24"]
db_subnet_cidrs = ["10.0.100.0/24", "10.0.200.0/24"]

# Database Configuration
db_instance_class = "db.r6g.large"
db_allocated_storage = 100
db_max_allocated_storage = 1000
db_backup_retention_period = 7
db_deletion_protection = true

# Redis Configuration
redis_node_type = "cache.r6g.large"
redis_num_cache_nodes = 2
redis_parameter_group_name = "default.redis7"

# EKS Configuration
eks_node_instance_types = ["t3.large"]
eks_node_group_desired_size = 3
eks_node_group_max_size = 10
eks_node_group_min_size = 2

# Monitoring
enable_monitoring = true
log_retention_days = 30

# Security
enable_deletion_protection = true
backup_retention_period = 30

# Cost Optimization
enable_spot_instances = false
enable_scheduled_scaling = true

# Feature Flags
enable_waf = true
enable_cloudfront = true
enable_elasticsearch = false

# Notifications
notification_email = "ops@adsellers.com"
slack_webhook_url = "https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK"

# Application Configuration
docker_image_tag = "latest"
app_replicas = 3
worker_replicas = 2
app_cpu_request = "500m"
app_memory_request = "1Gi"
app_cpu_limit = "1000m"
app_memory_limit = "2Gi"

# External Service API Keys (will be stored in Secrets Manager)
openai_api_key = "sk-your-openai-key"
meta_app_id = "your-meta-app-id"
meta_app_secret = "your-meta-app-secret"
stripe_secret_key = "sk_live_your-stripe-key"
sendgrid_api_key = "SG.your-sendgrid-key"

# Resource Tagging
tags = {
  Project = "AdSellers"
  Environment = "production"
  Owner = "DevOps Team"
  CostCenter = "Engineering"
}
```

### Step 2: Initialize and Plan Terraform

```bash
# Initialize Terraform
terraform init

# Validate configuration
terraform validate

# Plan deployment
terraform plan -var-file="terraform.tfvars"

# Review the plan carefully before applying
```

### Step 3: Deploy Infrastructure

```bash
# Apply Terraform configuration
terraform apply -var-file="terraform.tfvars"

# This will create:
# - VPC with public/private subnets
# - EKS cluster with node groups
# - RDS PostgreSQL instance
# - ElastiCache Redis cluster
# - S3 buckets for storage
# - ALB for load balancing
# - Route 53 DNS records
# - ACM SSL certificates
# - CloudWatch log groups
# - Secrets Manager secrets
# - IAM roles and policies
```

**Expected deployment time: 15-20 minutes**

### Step 4: Configure kubectl

```bash
# Update kubeconfig
aws eks update-kubeconfig --region us-east-1 --name adsellers-production-cluster

# Verify connection
kubectl get nodes

# Should show your EKS worker nodes
```

### Step 5: Install AWS Load Balancer Controller

```bash
# Create IAM role for service account
export CLUSTER_NAME=adsellers-production-cluster
export AWS_REGION=us-east-1

# Download IAM policy
curl -o iam_policy.json https://raw.githubusercontent.com/kubernetes-sigs/aws-load-balancer-controller/v2.4.4/docs/install/iam_policy.json

# Create IAM policy
aws iam create-policy \
    --policy-name AWSLoadBalancerControllerIAMPolicy \
    --policy-document file://iam_policy.json

# Create service account
eksctl create iamserviceaccount \
  --cluster=$CLUSTER_NAME \
  --namespace=kube-system \
  --name=aws-load-balancer-controller \
  --role-name "AmazonEKSLoadBalancerControllerRole" \
  --attach-policy-arn=arn:aws:iam::ACCOUNT-ID:policy/AWSLoadBalancerControllerIAMPolicy \
  --approve

# Install AWS Load Balancer Controller
helm repo add eks https://aws.github.io/eks-charts
helm repo update

helm install aws-load-balancer-controller eks/aws-load-balancer-controller \
  -n kube-system \
  --set clusterName=$CLUSTER_NAME \
  --set serviceAccount.create=false \
  --set serviceAccount.name=aws-load-balancer-controller
```

### Step 6: Set Up Secrets

```bash
# Create Kubernetes secrets from AWS Secrets Manager
kubectl create secret generic app-secrets \
  --from-literal=database-url="$(aws secretsmanager get-secret-value --secret-id adsellers/production/database-url --query SecretString --output text)" \
  --from-literal=redis-url="$(aws secretsmanager get-secret-value --secret-id adsellers/production/redis-url --query SecretString --output text)" \
  --from-literal=jwt-secret="$(aws secretsmanager get-secret-value --secret-id adsellers/production/jwt-secret --query SecretString --output text)" \
  --from-literal=openai-api-key="$(aws secretsmanager get-secret-value --secret-id adsellers/production/openai-api-key --query SecretString --output text)" \
  --from-literal=stripe-secret-key="$(aws secretsmanager get-secret-value --secret-id adsellers/production/stripe-secret-key --query SecretString --output text)"
```

### Step 7: Deploy Application

```bash
# Apply Kubernetes manifests
kubectl apply -f ../k8s/app-deployment.yaml

# Check deployment status
kubectl get pods -n adsellers
kubectl get services -n adsellers
kubectl get ingress -n adsellers

# Wait for pods to be ready
kubectl wait --for=condition=ready pod -l app=adsellers-app -n adsellers --timeout=300s
```

### Step 8: Configure DNS

```bash
# Get ALB DNS name
ALB_DNS=$(kubectl get ingress adsellers-ingress -n adsellers -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')

echo "ALB DNS: $ALB_DNS"

# The Terraform configuration should have already created Route 53 records
# Verify DNS resolution
nslookup adsellers.com
nslookup api.adsellers.com
```

### Step 9: SSL Certificate Verification

```bash
# Check certificate status
aws acm list-certificates --region us-east-1

# Verify SSL is working
curl -I https://adsellers.com
curl -I https://api.adsellers.com
```

## 🔧 Post-Deployment Configuration

### Database Migration

```bash
# Run database migrations
kubectl exec -it deployment/adsellers-app -n adsellers -- npm run migrate:deploy

# Seed initial data (if needed)
kubectl exec -it deployment/adsellers-app -n adsellers -- npm run seed:production
```

### Monitoring Setup

```bash
# Install monitoring stack
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

# Install Prometheus
helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring \
  --create-namespace \
  --set grafana.adminPassword=your-secure-password

# Get Grafana URL
kubectl get svc -n monitoring prometheus-grafana
```

### Log Aggregation

```bash
# Install Fluent Bit for log shipping to CloudWatch
helm repo add fluent https://fluent.github.io/helm-charts
helm install fluent-bit fluent/fluent-bit \
  --namespace logging \
  --create-namespace \
  --set cloudWatch.enabled=true \
  --set cloudWatch.region=us-east-1 \
  --set cloudWatch.logGroupName=/aws/eks/adsellers/application
```

## 🔒 Security Configuration

### Network Policies

```bash
# Apply network policies for security
kubectl apply -f - <<EOF
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: adsellers-network-policy
  namespace: adsellers
spec:
  podSelector:
    matchLabels:
      app: adsellers-app
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: kube-system
    - podSelector:
        matchLabels:
          app: adsellers-app
  egress:
  - to: []
    ports:
    - protocol: TCP
      port: 443
    - protocol: TCP
      port: 5432
    - protocol: TCP
      port: 6379
EOF
```

### Pod Security Standards

```bash
# Apply pod security standards
kubectl label namespace adsellers pod-security.kubernetes.io/enforce=restricted
kubectl label namespace adsellers pod-security.kubernetes.io/audit=restricted
kubectl label namespace adsellers pod-security.kubernetes.io/warn=restricted
```

## 📊 Monitoring & Alerting

### CloudWatch Alarms

The Terraform configuration creates several CloudWatch alarms:

- **High CPU Usage**: >80% for 5 minutes
- **High Memory Usage**: >85% for 5 minutes
- **Database Connections**: >80% of max connections
- **Redis Memory Usage**: >90% for 5 minutes
- **Application Errors**: >10 errors per minute
- **Response Time**: >2 seconds average for 5 minutes

### Custom Metrics

```bash
# Deploy custom metrics collector
kubectl apply -f - <<EOF
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: cloudwatch-agent
  namespace: amazon-cloudwatch
spec:
  selector:
    matchLabels:
      name: cloudwatch-agent
  template:
    metadata:
      labels:
        name: cloudwatch-agent
    spec:
      containers:
      - name: cloudwatch-agent
        image: amazon/cloudwatch-agent:1.247354.0b251981
        # Configuration for custom metrics
EOF
```

## 🔄 Backup & Recovery

### Database Backups

```bash
# Automated backups are configured in Terraform
# Manual backup creation:
aws rds create-db-snapshot \
  --db-instance-identifier adsellers-production-db \
  --db-snapshot-identifier adsellers-manual-backup-$(date +%Y%m%d%H%M%S)
```

### Application Data Backup

```bash
# Backup S3 data to another region
aws s3 sync s3://adsellers-production-storage s3://adsellers-backup-storage --region us-west-2
```

### Disaster Recovery Testing

```bash
# Create disaster recovery environment
terraform workspace new dr
terraform apply -var-file="terraform.tfvars" -var="environment=dr"
```

## 🚀 Scaling Configuration

### Horizontal Pod Autoscaler

```bash
# HPA is configured in the Kubernetes manifests
# Monitor scaling events
kubectl get hpa -n adsellers
kubectl describe hpa adsellers-app-hpa -n adsellers
```

### Cluster Autoscaler

```bash
# Install cluster autoscaler
kubectl apply -f https://raw.githubusercontent.com/kubernetes/autoscaler/master/cluster-autoscaler/cloudprovider/aws/examples/cluster-autoscaler-autodiscover.yaml

# Configure for your cluster
kubectl -n kube-system annotate deployment.apps/cluster-autoscaler cluster-autoscaler.kubernetes.io/safe-to-evict="false"
kubectl -n kube-system edit deployment.apps/cluster-autoscaler
```

## 🔍 Troubleshooting

### Common Issues

#### Pods Not Starting
```bash
# Check pod status
kubectl get pods -n adsellers
kubectl describe pod <pod-name> -n adsellers
kubectl logs <pod-name> -n adsellers
```

#### Database Connection Issues
```bash
# Test database connectivity
kubectl exec -it deployment/adsellers-app -n adsellers -- psql $DATABASE_URL -c "SELECT 1;"
```

#### Load Balancer Issues
```bash
# Check ALB status
kubectl describe ingress adsellers-ingress -n adsellers
aws elbv2 describe-load-balancers
```

#### DNS Resolution Issues
```bash
# Check Route 53 records
aws route53 list-resource-record-sets --hosted-zone-id <zone-id>
nslookup adsellers.com
dig adsellers.com
```

### Health Checks

```bash
# Application health check
curl https://api.adsellers.com/health

# Database health check
kubectl exec -it deployment/adsellers-app -n adsellers -- npm run health:db

# Redis health check
kubectl exec -it deployment/adsellers-app -n adsellers -- npm run health:redis
```

## 📋 Maintenance Procedures

### Regular Maintenance Tasks

1. **Weekly**:
   - Review CloudWatch metrics and alarms
   - Check application logs for errors
   - Verify backup completion
   - Update security patches

2. **Monthly**:
   - Review and optimize costs
   - Update dependencies
   - Performance testing
   - Disaster recovery testing

3. **Quarterly**:
   - Security audit
   - Infrastructure review
   - Capacity planning
   - Documentation updates

### Update Procedures

```bash
# Update application
kubectl set image deployment/adsellers-app adsellers-app=adsellers:v1.2.0 -n adsellers
kubectl rollout status deployment/adsellers-app -n adsellers

# Rollback if needed
kubectl rollout undo deployment/adsellers-app -n adsellers
```

## 📞 Support & Escalation

### Monitoring Contacts
- **Primary**: ops@adsellers.com
- **Secondary**: dev-team@adsellers.com
- **Emergency**: +1-555-ADSELLERS

### Escalation Procedures
1. **Level 1**: DevOps Engineer (Response: 15 minutes)
2. **Level 2**: Senior DevOps Engineer (Response: 30 minutes)
3. **Level 3**: Engineering Manager (Response: 1 hour)
4. **Level 4**: CTO (Response: 2 hours)

---

**Infrastructure deployed successfully!** 🎉

Next steps:
- [Application Deployment](./application-deployment.md)
- [Monitoring Setup](./monitoring-setup.md)
- [Security Configuration](./security-configuration.md)