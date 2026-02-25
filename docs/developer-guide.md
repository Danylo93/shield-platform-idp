# ðŸ‘¨â€ðŸ’» Developer Guide - Mayday IDP

Guia completo para desenvolvedores que utilizam a plataforma IDP.

## ðŸ“š Ãndice

- [VisÃ£o Geral](#visÃ£o-geral)
- [Workflows](#workflows)
- [Helm Chart Customization](#helm-chart-customization)
- [GitOps com ArgoCD](#gitops-com-argocd)
- [CI/CD Pipeline](#cicd-pipeline)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## ðŸŽ¯ VisÃ£o Geral

A plataforma IDP fornece uma experiÃªncia de self-service para criar, deployar e gerenciar microserviÃ§os no Kubernetes seguindo as melhores prÃ¡ticas de Platform Engineering.

### Componentes Principais

```mermaid
graph TB
    Dev[Developer] --> S.H.I.E.L.D Platform[S.H.I.E.L.D Platform Portal]
    S.H.I.E.L.D Platform --> Git[GitHub Repository]
    Git --> GHA[GitHub Actions]
    GHA --> Registry[Container Registry]
    Git --> ArgoCD[ArgoCD]
    ArgoCD --> K8s[Kubernetes Cluster]
    Registry --> K8s
```

## ðŸ”„ Workflows

### 1. CriaÃ§Ã£o de Novo ServiÃ§o

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant BS as S.H.I.E.L.D Platform
    participant GH as GitHub
    participant AR as ArgoCD
    participant K8s as Kubernetes

    Dev->>BS: Create from Template
    BS->>GH: Generate Repository
    BS->>GH: Push Initial Code
    BS->>BS: Register in Catalog
    Dev->>GH: Clone & Develop
    Dev->>GH: Push Code
    GH->>GH: Run CI/CD
    Dev->>AR: Create Application
    AR->>K8s: Deploy
```

### 2. Development & Deployment

#### Staging
1. Desenvolva em branch feature
2. Abra Pull Request
3. CI roda testes e build
4. Merge para `main`
5. ArgoCD detecta mudanÃ§a
6. Deploy automÃ¡tico para staging

#### Production
1. Crie tag de release (`v1.0.0`)
2. GitHub Actions publica imagem taggeada
3. Atualize application ArgoCD para usar a tag
4. Sync manual no ArgoCD UI
5. ValidaÃ§Ã£o em produÃ§Ã£o

## âš™ï¸ Helm Chart Customization

### Estrutura do Chart

```
helm/
â”œâ”€â”€ Chart.yaml           # Metadados do chart
â”œâ”€â”€ templates/           # Templates Kubernetes (symlink para app-template)
â”œâ”€â”€ values-stg.yaml      # Valores para staging
â””â”€â”€ values-prd.yaml      # Valores para production
```

### ConfiguraÃ§Ãµes Comuns

#### Recursos (CPU/Memory)

```yaml
# values-stg.yaml
resources:
  requests:
    cpu: 100m
    memory: 128Mi
  limits:
    cpu: 500m
    memory: 512Mi
```

#### Autoscaling

```yaml
hpa:
  enabled: true
  minReplicas: 2
  maxReplicas: 10
  cpuUtilization: 70  # Escala quando CPU > 70%
```

#### ConfiguraÃ§Ãµes de Ambiente

```yaml
configMap:
  enabled: true
  data:
    APP_ENV: "production"
    LOG_LEVEL: "info"
    FEATURE_FLAG_X: "true"
    DATABASE_HOST: "postgres.database.svc.cluster.local"
```

#### Secrets

âš ï¸ **Nunca commite secrets no Git!**

Use uma das abordagens:

**OpÃ§Ã£o 1: Sealed Secrets** (Recomendado)
```bash
# Instalar sealed-secrets controller
helm install sealed-secrets sealed-secrets/sealed-secrets -n kube-system

# Criar secret
kubectl create secret generic my-secret \
  --from-literal=api-key=supersecret \
  --dry-run=client -o yaml | \
  kubeseal -o yaml > sealed-secret.yaml

# Commitar sealed-secret.yaml
```

**OpÃ§Ã£o 2: External Secrets**
```yaml
secret:
  enabled: true
  data:
    # Values must be base64 encoded
    API_KEY: "c3VwZXJzZWNyZXQ="  # base64 encoded
```

#### Service Account & RBAC

Para acessar recursos Kubernetes:

```yaml
serviceAccount:
  enabled: true
  rbac:
    enabled: true
    rules:
      - apiGroups: [""]
        resources: ["configmaps", "secrets"]
        verbs: ["get", "list"]
```

#### Ingress

```yaml
ingress:
  enabled: true
  className: nginx
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
  hosts:
    - host: myapp.example.com
      paths:
        - path: /
          pathType: Prefix
  tls:
    - secretName: myapp-tls
      hosts:
        - myapp.example.com
```

## ðŸ” GitOps com ArgoCD

### Criar Application

**Staging**:
```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: my-service-stg
  namespace: argocd
spec:
  project: platform-services
  source:
    repoURL: https://github.com/org/my-service.git
    targetRevision: main  # Branch
    path: helm
    helm:
      valueFiles:
        - values-stg.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: staging
  syncPolicy:
    automated:  # Auto-sync habilitado
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
```

**Production**:
```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: my-service-prd
  namespace: argocd
spec:
  project: platform-services
  source:
    repoURL: https://github.com/org/my-service.git
    targetRevision: v1.0.0  # Tag especÃ­fica
    path: helm
    helm:
      valueFiles:
        - values-prd.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: production
  syncPolicy:
    syncOptions:
      - CreateNamespace=true
    # Sem automated - deploy manual apenas
```

### OperaÃ§Ãµes ArgoCD

```bash
# Listar apps
argocd app list

# Ver detalhes
argocd app get my-service-stg

# Ver diff
argocd app diff my-service-stg

# Sync manual
argocd app sync my-service-stg

# Rollback
argocd app rollback my-service-prd

# Ver histÃ³rico
argocd app history my-service-prd
```

## ðŸš€ CI/CD Pipeline

O template gera um GitHub Actions workflow `.github/workflows/ci-cd.yaml`:

### Triggers

- **Push para `main`**: Build e push com tag `main`
- **Pull Request**: Build apenas (nÃ£o faz push)
- **Tag `v*`**: Build e push com tag semÃ¢ntica

### CustomizaÃ§Ã£o

```yaml
# Adicionar testes
- name: Run tests
  run: |
    npm test
    npm run lint

# Build multi-arch
- name: Build Docker image
  uses: docker/build-push-action@v5
  with:
    platforms: linux/amd64,linux/arm64
    # ...
```

## âœ… Best Practices

### 1. Versionamento SemÃ¢ntico

Use tags semÃ¢nticas em produÃ§Ã£o:
- `v1.0.0` - Release inicial
- `v1.1.0` - Nova feature
- `v1.1.1` - Bugfix

```bash
git tag -a v1.0.0 -m "Release 1.0.0"
git push origin v1.0.0
```

### 2. Health Checks

Implemente endpoints de saÃºde:

```javascript
// Node.js example
app.get('/health', (req, res) => {
  // Check database, dependencies, etc
  res.status(200).json({ status: 'healthy' });
});

app.get('/ready', (req, res) => {
  // Check if ready to receive traffic
  res.status(200).json({ status: 'ready' });
});
```

Configure no Helm:

```yaml
probes:
  liveness:
    path: /health
    initialDelaySeconds: 30
  readiness:
    path: /ready
    initialDelaySeconds: 10
```

### 3. Resource Limits

Sempre defina requests e limits:

```yaml
resources:
  requests:  # Garantido
    cpu: 100m
    memory: 128Mi
  limits:    # MÃ¡ximo permitido
    cpu: 500m
    memory: 512Mi
```

### 4. Labels e Annotations

Use labels consistentes:

```yaml
labels:
  owner: "platform-team"
  tier: "critical"
  team: "backend"
  cost-center: "engineering"
```

## ðŸ”§ Troubleshooting

### Application nÃ£o sincroniza no ArgoCD

```bash
# Ver eventos
kubectl get events -n argocd

# Logs do argocd-repo-server
kubectl logs -n argocd -l app.kubernetes.io/name=argocd-repo-server

# ForÃ§ar refresh
argocd app get my-service --refresh
```

### Pods em CrashLoopBackOff

```bash
# Ver logs
kubectl logs -n <namespace> <pod-name>

# Ver eventos
kubectl describe pod -n <namespace> <pod-name>

# Verificar configmap/secrets
kubectl get configmap,secret -n <namespace>
```

### Helm template errors

```bash
# Validar localmente
cd helm
helm template test . -f values-stg.yaml

# Dry-run
helm install test . -f values-stg.yaml --dry-run --debug
```

### ImagePullBackOff

```bash
# Verificar secret do registry
kubectl get secret -n <namespace>

# Verificar imagem existe
docker pull ghcr.io/org/app:tag
```

## ðŸ“Š Observabilidade

### Logs

```bash
# Tail logs
kubectl logs -f -n staging -l app=my-service

# Logs de mÃºltiplos pods
kubectl logs -n staging -l app=my-service --tail=100 --prefix
```

### MÃ©tricas

O HPA usa mÃ©tricas do Metrics Server:

```bash
# Ver mÃ©tricas
kubectl top pods -n staging
kubectl top nodes
```

### Debugging

```bash
# Exec no container
kubectl exec -it -n staging <pod-name> -- sh

# Port-forward para debug local
kubectl port-forward -n staging <pod-name> 8080:3000
```

## ðŸ”— Links Ãšteis

- [Kubernetes Best Practices](https://kubernetes.io/docs/concepts/configuration/overview/)
- [Helm Chart Development](https://helm.sh/docs/chart_template_guide/)
- [ArgoCD Best Practices](https://argo-cd.readthedocs.io/en/stable/user-guide/best_practices/)
- [12 Factor App](https://12factor.net/)

---

**Contribua!** Encontrou um problema ou tem sugestÃµes? Abra uma issue ou PR.


