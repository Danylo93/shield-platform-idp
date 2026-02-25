Ã§a p # 07 - Runbook Local vs Cloud

Este guia separa exatamente o que rodar no modo local e no modo nuvem.

## 1) Execucao local (laboratorio)

Objetivo: validar portal, GitOps, deploy no cluster local e observabilidade sem custo de cloud.

### 1.0 Subida rapida com Docker Compose (core)

Sobe S.H.I.E.L.D Platform + Postgres com um comando:

```bash
cd /d/Desenvolvimento/Projetinhos/mayday-idp
docker compose -f docker-compose.local.yml up -d
```

No primeiro `up`, a imagem local do S.H.I.E.L.D Platform e buildada (`Dockerfile.shield-local`).
Nos proximos starts, sobe rapido sem reinstalar dependencias.

Quando alterar codigo/config no `avengers/` ou `platform/`, rebuild:

```bash
docker compose -f docker-compose.local.yml build shield-platform
docker compose -f docker-compose.local.yml up -d
```

Parar:

```bash
docker compose -f docker-compose.local.yml down
```

Portal: `http://localhost:3000`  
Backend: `http://localhost:7007`

Observacao importante:
- `docker compose` aqui sobe o **core da plataforma** (S.H.I.E.L.D Platform + banco).
- ArgoCD, Crossplane e stack completa de observabilidade continuam recomendados via Kubernetes/Helm (secoes abaixo).

### 1.1 Pre requisitos

- Docker Desktop com Kubernetes habilitado
- `kubectl`
- `helm`
- Node.js 22+ e Yarn 4

### 1.2 Selecionar contexto local

```bash
kubectl config use-context docker-desktop
kubectl get nodes
```

Esperado: pelo menos 1 node `Ready`.

### 1.3 Subir S.H.I.E.L.D Platform

```bash
cd avengers
yarn install
yarn start:clean
```

S.H.I.E.L.D Platform: `http://localhost:3000`

Se aparecer `Could not fetch catalog entities`, valide backend:

```bash
curl -i http://localhost:7007/api/catalog/entities?limit=1
```

Esperado: `HTTP/1.1 200`.

### 1.3.1 Login e RBAC (local + Azure AD)

Metodos de login disponiveis:

- Azure AD (botao `Entrar com Microsoft`)
- Login local com usuario/senha (botao `Entrar`)

Usuarios locais padrao:

- `admin` / `admin123` -> perfil `admin (devops)` com acesso total
- `user` / `user123` -> perfil `user (desenvolvedor)` com acesso somente de consumo/leitura

Override opcional via `.env.local`:

```bash
AUTH_LOCAL_ADMIN_PASSWORD=<nova-senha-admin>
AUTH_LOCAL_USER_PASSWORD=<nova-senha-user>
```

### 1.4 Instalar ArgoCD local

```bash
helm repo add argo https://argoproj.github.io/argo-helm
helm repo update
kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install argocd argo/argo-cd -n argocd -f platform/argocd/helm/argocd/values.yaml

kubectl apply -f argocd/projects/platform-services.yaml
kubectl apply -f argocd/applications/stg/teste-idp.yaml
kubectl get applications -n argocd
```

Abrir ArgoCD:

```bash
kubectl port-forward svc/argocd-server -n argocd 8080:80
```

ArgoCD UI: `http://localhost:8080`

Senha admin inicial:

```bash
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d
```

### 1.5 Instalar observabilidade local

```bash
kubectl create namespace observability --dry-run=client -o yaml | kubectl apply -f -
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

helm upgrade --install kube-prometheus-stack prometheus-community/kube-prometheus-stack -n observability -f platform/observability/kube-prometheus-stack/values.yaml
helm upgrade --install loki grafana/loki -n observability -f platform/observability/loki/values.yaml
helm upgrade --install tempo grafana/tempo -n observability -f platform/observability/tempo/values.yaml
helm upgrade --install alloy grafana/alloy -n observability -f platform/observability/alloy/values.yaml

kubectl get pods -n observability
```

Grafana:

```bash
kubectl -n observability port-forward svc/kube-prometheus-stack-grafana 3001:80
```

Grafana UI: `http://localhost:3001`

### 1.6 Crossplane local (control-plane)

Sem credencial cloud, o Crossplane sobe, mas nao provisiona recursos reais.

```bash
helm repo add crossplane-stable https://charts.crossplane.io/stable
helm repo update
kubectl create namespace crossplane-system --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install crossplane crossplane-stable/crossplane -n crossplane-system -f platform/crossplane/helm/crossplane/values.yaml

kubectl apply -f platform/crossplane/xrd/objectstorage/xrd.yaml
kubectl apply -f platform/crossplane/compositions/objectstorage/aws/composition.yaml
kubectl get xrds
```

## 2) Execucao em nuvem (AWS padrao)

Objetivo: fluxo completo com EKS + ArgoCD + Crossplane provisionando recursos + CI/CD com ECR.

### 2.1 Provisionar EKS (Terraform)

```bash
cd infra/eks
cp terraform.tfvars.example terraform.tfvars
terraform init
terraform plan
terraform apply
aws eks update-kubeconfig --region us-east-1 --name mayday-idp
kubectl get nodes
```

### 2.2 Instalar ArgoCD no EKS

```bash
helm repo add argo https://argoproj.github.io/argo-helm
helm repo update
kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install argocd argo/argo-cd -n argocd -f platform/argocd/helm/argocd/values.yaml

kubectl apply -f platform/argocd/projects/dev.yaml
kubectl apply -f platform/argocd/projects/hmg.yaml
kubectl apply -f platform/argocd/projects/prod.yaml
kubectl apply -f platform/argocd/applicationsets/apps-by-env.yaml
kubectl get applicationsets -n argocd
```

Importante: substituir `REPLACE_ORG` nos manifests em `platform/argocd`.

### 2.3 Instalar Crossplane no EKS

```bash
helm repo add crossplane-stable https://charts.crossplane.io/stable
helm repo update
kubectl create namespace crossplane-system --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install crossplane crossplane-stable/crossplane -n crossplane-system -f platform/crossplane/helm/crossplane/values.yaml

kubectl apply -f platform/crossplane/providers/aws/provider-s3.yaml
kubectl apply -f platform/crossplane/providers/aws/provider-rds.yaml
kubectl apply -f platform/crossplane/providers/aws/providerconfig.yaml
kubectl apply -f platform/crossplane/xrd/objectstorage/xrd.yaml
kubectl apply -f platform/crossplane/compositions/objectstorage/aws/composition.yaml
kubectl apply -f platform/crossplane/xrd/database/xrd.yaml
```

Criar credencial (lab):

```bash
kubectl -n crossplane-system create secret generic aws-creds --from-file=creds=./aws-provider-creds.txt
```

### 2.4 Instalar observabilidade no EKS

```bash
kubectl create namespace observability --dry-run=client -o yaml | kubectl apply -f -
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

helm upgrade --install kube-prometheus-stack prometheus-community/kube-prometheus-stack -n observability -f platform/observability/kube-prometheus-stack/values.yaml
helm upgrade --install loki grafana/loki -n observability -f platform/observability/loki/values.yaml
helm upgrade --install tempo grafana/tempo -n observability -f platform/observability/tempo/values.yaml
helm upgrade --install alloy grafana/alloy -n observability -f platform/observability/alloy/values.yaml
```

## 3) Deploy de um servico (GitOps)

### 3.1 Via S.H.I.E.L.D Platform (recomendado)

1. Acesse `Create` no S.H.I.E.L.D Platform.
2. Use o template `service-fastapi`.
3. Preencha parametros (`name`, `owner`, `envs`, `cloudProvider`, `enableDb`, etc).
4. O Scaffolder cria repo de servico e PR no repo GitOps.

### 3.2 Fluxo de deploy

1. Merge do PR no repo de servico.
2. GitHub Actions build/push imagem.
3. Workflow `update-gitops` abre PR de bump de tag.
4. Merge do PR no GitOps.
5. ArgoCD sincroniza automaticamente.

### 3.3 Validacao de deploy

```bash
kubectl get applications -n argocd
kubectl get pods -n <service>-dev
kubectl get pods -n <service>-hmg
kubectl get pods -n <service>-prod
```

## 4) Checklist rapido

- S.H.I.E.L.D Platform: `http://localhost:3000`
- ArgoCD: `http://localhost:8080` (com port-forward)
- Grafana: `http://localhost:3001` (com port-forward)
- `kubectl get applications -n argocd` retorna apps
- `kubectl get xrds` retorna XRDs
- `kubectl get pods -n observability` com pods `Running`


