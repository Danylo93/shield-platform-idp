# ArgoCD GitOps Configuration

Este diretório contém as configurações para implantação GitOps usando ArgoCD.

## 📁 Estrutura

```
argocd/
├── app-of-apps.yaml          # Application of Applications (root)
├── projects/                  # ArgoCD Projects
│   └── platform-services.yaml
└── applications/              # Application manifests
    ├── stg/                   # Staging applications
    │   └── demo-app.yaml
    └── prd/                   # Production applications
        └── demo-app.yaml
```

## 🚀 Getting Started

### 1. Apply ArgoCD Project

```bash
kubectl apply -f argocd/projects/platform-services.yaml
```

### 2. Deploy App-of-Apps

```bash
kubectl apply -f argocd/app-of-apps.yaml
```

Isso irá fazer com que o ArgoCD gerencie automaticamente todas as aplicações nos diretórios `applications/stg/` e `applications/prd/`.

### 3. Verificar Aplicações

```bash
# Listar todas as aplicações
kubectl get applications -n argocd

# Ver detalhes de uma aplicação
kubectl describe application demo-app-stg -n argocd

# Verificar sync status via CLI
argocd app list
argocd app get demo-app-stg
```

## 📋 Adicionando Nova Aplicação

### Via Backstage (Recomendado)

1. Abra o Backstage: http://localhost:3000
2. Vá em "Create" → "Microservice Template"
3. Preencha os dados e crie o repositório
4. O template já inclui os valores Helm necessários

### Manualmente

Crie um arquivo em `applications/stg/` ou `applications/prd/`:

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
    syncOptions:
      - CreateNamespace=true
```

## ⚙️ Políticas de Sync

### Staging
- **Automated Sync**: Habilitado
- **Self-Heal**: Habilitado
- **Prune**: Habilitado
- **Branch**: `main`

### Production
- **Automated Sync**: Desabilitado (deploy manual)
- **Branch/Tag**: Tags com versionamento semântico (ex: `v1.0.0`)

## 🔧 Sincronização Manual

```bash
# Sync staging
argocd app sync demo-app-stg

# Sync production (require manual approval)
argocd app sync demo-app-prd
```

## 🔍 Troubleshooting

### Application não sincroniza

```bash
# Ver detalhes
argocd app get <app-name>

# Ver logs de sync
argocd app logs <app-name>

# Forçar refresh
argocd app get <app-name> --refresh
```

### Diff entre Git e Cluster

```bash
argocd app diff <app-name>
```

## 🔗 Links Úteis

- [ArgoCD UI](http://localhost:8080) (após port-forward)
- [ArgoCD Documentation](https://argo-cd.readthedocs.io/)
- [App of Apps Pattern](https://argo-cd.readthedocs.io/en/stable/operator-manual/cluster-bootstrapping/)
