# ðŸš€ Getting Started with Mayday IDP

Bem-vindo Ã  Internal Developer Platform (IDP) do Mayday! Este guia irÃ¡ ajudÃ¡-lo a comeÃ§ar a usar a plataforma para criar e deployar microserviÃ§os.

## ðŸ“‹ PrÃ©-requisitos

Antes de comeÃ§ar, certifique-se de ter:

- [ ] WSL2 instalado (Ubuntu 24.04 LTS ou superior)
- [ ] Git configurado
- [ ] Conta GitHub com acesso de escrita
- [ ] Token GitHub (para S.H.I.E.L.D Platform)

## ðŸ”§ Setup do Ambiente

### 1. Clonar o RepositÃ³rio

```bash
git clone https://github.com/yannkistenmacker/mayday-idp.git
cd mayday-idp
```

### 2. Executar o Setup Automatizado

O script `env-up.sh` instala e configura todos os componentes necessÃ¡rios:

```bash
chmod +x env-up.sh
./env-up.sh
```

Este script irÃ¡ instalar:
- âœ… Docker
- âœ… Golang
- âœ… kubectl
- âœ… kind (Kubernetes in Docker)
- âœ… Helm
- âœ… ArgoCD

**Tempo estimado**: 5-10 minutos

### 3. Verificar a InstalaÃ§Ã£o

```bash
# Check cluster
kubectl get nodes

# Check ArgoCD
kubectl get pods -n argocd
```

### 4. Acessar o ArgoCD

Em um terminal separado:

```bash
kubectl port-forward svc/argocd-server -n argocd 8080:80
```

Obter a senha do admin:

```bash
kubectl get secret argocd-initial-admin-secret -n argocd -o jsonpath='{.data.password}' | base64 -d
echo
```

Acesse: http://localhost:8080
- **Username**: `admin`
- **Password**: (obtida no comando acima)

## ðŸŽ¨ Iniciar o S.H.I.E.L.D Platform

### 1. Configurar Token do GitHub

```bash
export GITHUB_TOKEN=ghp_your_token_here
```

> **Tip**: Crie um Personal Access Token em https://github.com/settings/tokens com permissÃµes `repo` e `workflow`.

### 2. Instalar DependÃªncias

```bash
cd avengers
yarn install
```

### 3. Iniciar o S.H.I.E.L.D Platform

```bash
yarn dev
```

Acesse: http://localhost:3000

## ðŸ“¦ Criar Seu Primeiro MicroserviÃ§o

### Via S.H.I.E.L.D Platform (Recomendado)

1. Abra http://localhost:3000
2. Clique em **"Create"** no menu lateral
3. Selecione **"Microservice Template (IDP Golden Path)"**
4. Preencha o formulÃ¡rio:
   - **Service Name**: `my-first-service`
   - **Description**: "My first IDP service"
   - **Owner**: Selecione seu usuÃ¡rio
   - **Runtime**: Node.js
   - **Repository**: `github.com/yannkistenmacker/my-first-service`
5. Clique em **"Create"**

O S.H.I.E.L.D Platform irÃ¡:
- âœ… Criar o repositÃ³rio no GitHub
- âœ… Gerar estrutura completa do serviÃ§o
- âœ… Incluir Helm chart padronizado
- âœ… Configurar GitHub Actions CI/CD
- âœ… Registrar no catÃ¡logo

### 2. Clonar e Desenvolver

```bash
git clone https://github.com/yannkistenmacker/my-first-service.git
cd my-first-service

# Adicionar cÃ³digo da aplicaÃ§Ã£o
# ...commit and push

git add .
git commit -m "feat: initial implementation"
git push origin main
```

### 3. Deploy via ArgoCD

#### Criar ArgoCD Application

```bash
cat <<EOF | kubectl apply -f -
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: my-first-service-stg
  namespace: argocd
spec:
  project: platform-services
  source:
    repoURL: https://github.com/yannkistenmacker/my-first-service.git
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
EOF
```

#### Verificar Deployment

```bash
# Via kubectl
kubectl get pods -n staging

# Via ArgoCD UI
# Acesse http://localhost:8080 e veja a aplicaÃ§Ã£o sincronizando
```

## ðŸ” Verificar AplicaÃ§Ã£o

```bash
# Get all resources
kubectl get all -n staging -l app=my-first-service

# Check logs
kubectl logs -n staging -l app=my-first-service -f

# Port-forward para testar localmente
kubectl port-forward -n staging svc/my-first-service 3000:3000
```

Acesse: http://localhost:3000

## ðŸŽ¯ PrÃ³ximos Passos

- ðŸ“– Leia o [Developer Guide](./developer-guide.md) para aprender mais
- ðŸ”§ Customize os valores Helm em `values-stg.yaml` e `values-prd.yaml`
- ðŸš€ Deploy para produÃ§Ã£o quando estiver pronto
- ðŸ“Š Configure observabilidade (mÃ©tricas, logs, traces)

## ðŸ†˜ Troubleshooting

### ArgoCD nÃ£o sincroniza

```bash
# Ver detalhes da aplicaÃ§Ã£o
kubectl describe application my-first-service-stg -n argocd

# ForÃ§ar sync
kubectl patch application my-first-service-stg -n argocd \
  --type merge -p '{"operation":{"initiatedBy":{"username":"admin"},"sync":{}}}'
```

### Pods nÃ£o iniciam

```bash
# Ver eventos
kubectl get events -n staging --sort-by='.lastTimestamp'

# Descrever pod
kubectl describe pod -n staging -l app=my-first-service
```

### S.H.I.E.L.D Platform nÃ£o encontra template

Verifique se o template estÃ¡ registrado em `avengers/app-config.yaml`:

```yaml
catalog:
  locations:
    - type: file
      target: ../../templates/microservice-template/template.yaml
      rules:
        - allow: [Template]
```

## ðŸ“š Recursos Adicionais

- [Helm Chart Template Documentation](../app-template/README.md)
- [ArgoCD Documentation](../argocd/README.md)
- [Documentacao do framework](./01-overview.md)
- [ArgoCD Official Docs](https://argo-cd.readthedocs.io/)

---

**DÃºvidas?** Abra uma issue no repositÃ³rio ou consulte a documentaÃ§Ã£o.



