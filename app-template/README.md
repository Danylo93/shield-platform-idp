# App Template - Helm Chart

Golden Path Helm Chart para aplicações Kubernetes no IDP.

## 🎯 Objetivo

Este chart fornece uma base padronizada para deploy de aplicações no Kubernetes, seguindo as melhores práticas de Platform Engineering e garantindo consistência entre ambientes.

## 📦 Recursos Kubernetes

O chart provisiona os seguintes recursos:

- **Deployment** - Com probes de liveness/readiness
- **Service** - Exposição ClusterIP
- **Ingress** - Roteamento HTTP/HTTPS (opcional)
- **HorizontalPodAutoscaler** - Escalabilidade automática
- **PodDisruptionBudget** - Alta disponibilidade
- **ConfigMap** - Configurações não-sensíveis
- **Secret** - Dados sensíveis (base64)
- **ServiceAccount** - Identidade para workloads + RBAC

## 🚀 Uso Básico

### Instalação Local

```bash
helm install my-app ./app-template \
  --set app.name=my-app \
  --set app.environment=local \
  --set image.repository=nginx \
  --set image.tag=alpine
```

### Instalação com Values File

```bash
helm install my-app ./app-template -f values-stg.yaml
```

### Upgrade

```bash
helm upgrade my-app ./app-template -f values-prd.yaml
```

## ⚙️ Configuração

### Valores Obrigatórios

```yaml
app:
  name: "my-app"           # Nome da aplicação
  environment: "staging"   # Ambiente (local, stg, prd)

image:
  repository: "myregistry/myapp"  # Registry + imagem
  tag: "v1.0.0"                   # Tag da imagem
```

### ConfigMap (Opcional)

```yaml
configMap:
  enabled: true
  data:
    APP_ENV: "production"
    LOG_LEVEL: "info"
    FEATURE_FLAG: "true"
```

### Secret (Opcional)

⚠️ **Valores devem estar em base64**

```yaml
secret:
  enabled: true
  data:
    API_KEY: "bXlzZWNyZXRrZXk="        # echo -n "mysecretkey" | base64
    DB_PASSWORD: "c2VjcmV0cGFzcw=="   # echo -n "secretpass" | base64
```

### ServiceAccount + RBAC (Opcional)

```yaml
serviceAccount:
  enabled: true
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789012:role/my-role
  rbac:
    enabled: true
    rules:
      - apiGroups: [""]
        resources: ["configmaps", "secrets"]
        verbs: ["get", "list"]
```

### HPA (Horizontal Pod Autoscaler)

```yaml
hpa:
  enabled: true
  minReplicas: 2
  maxReplicas: 10
  cpuUtilization: 70
```

### Ingress

```yaml
ingress:
  enabled: true
  className: nginx
  hosts:
    - host: myapp.example.com
      paths:
        - path: /
          pathType: Prefix
```

## 📁 Estrutura de Valores por Ambiente

### `values-local.yaml`
Para desenvolvimento local (kind/minikube)

### `values-stg.yaml`
Para ambiente de staging

### `values-prd.yaml`
Para ambiente de produção

## 🔍 Validação

### Lint

```bash
helm lint .
```

### Template Rendering

```bash
helm template my-app . --debug
```

### Dry Run

```bash
helm install my-app . --dry-run --debug
```

## 📚 Melhores Práticas

1. **Sempre defina resource limits** - Evita consumo descontrolado de recursos
2. **Use probes adequadamente** - Configure caminhos corretos de health check
3. **Separe configs por ambiente** - Use values files específicos
4. **Mantenha secrets fora do Git** - Use sealed-secrets ou external-secrets
5. **Habilite HPA em produção** - Garanta escalabilidade
6. **Configure PDB** - Previna downtimes durante atualizações

## 🔗 Integração com ArgoCD

Este chart é projetado para ser deployado via GitOps com ArgoCD:

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: my-app-stg
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/myorg/myapp
    targetRevision: main
    path: helm
    helm:
      valueFiles:
        - values-stg.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: staging
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
```

## 📖 Referências

- [Helm Best Practices](https://helm.sh/docs/chart_best_practices/)
- [Kubernetes Probes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)
- [HPA Documentation](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/)
