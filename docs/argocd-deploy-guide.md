# ðŸš€ Guia RÃ¡pido - Deploy com ArgoCD

## Seu MicroserviÃ§o Criado

âœ… RepositÃ³rio: https://github.com/Danylo93/teste-unico
âœ… Helm chart gerado
âœ… CI/CD configurado

## ðŸ“‹ Passos para Deploy

### 1. Aplicar Projeto ArgoCD (se ainda nÃ£o fez)

```bash
kubectl apply -f argocd/projects/platform-services.yaml
```

### 2. Criar Application para seu ServiÃ§o

JÃ¡ criei o arquivo: `argocd/applications/stg/teste-unico.yaml`

Aplique no cluster:

```bash
kubectl apply -f argocd/applications/stg/teste-unico.yaml
```

### 3. Acessar ArgoCD UI

```bash
# Port forward para acessar ArgoCD
kubectl port-forward svc/argocd-server -n argocd 8080:443

# Abra no navegador
# https://localhost:8080
```

**Credenciais**:
- Username: `admin`
- Password: Execute para ver:
  ```bash
  kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d
  ```

### 4. Ver sua Application

No ArgoCD UI vocÃª verÃ¡:
- **Application Name**: `teste-unico-stg`
- **Sync Status**: OutOfSync â†’ Synced
- **Health**: Progressing â†’ Healthy

## ðŸ”„ Workflow GitOps

1. **Push cÃ³digo** â†’ GitHub Actions builda imagem
2. **Imagem pronta** â†’ Manual ou auto-sync no ArgoCD  
3. **ArgoCD sincroniza** â†’ Deploy no Kubernetes
4. **ServiÃ§o rodando** â†’ Namespace `staging`

## ðŸ“Š Comandos Ãšteis

```bash
# Listar applications
kubectl get applications -n argocd

# Ver detalhes
kubectl describe application teste-unico-stg -n argocd

# Ver pods do seu serviÃ§o
kubectl get pods -n staging

# Ver logs
kubectl logs -f deployment/teste-unico -n staging
```

## âš ï¸ Nota Importante

O **primeiro sync pode falhar** porque:
- A imagem Docker ainda nÃ£o foi construÃ­da
- GitHub Actions ainda estÃ¡ rodando

**SoluÃ§Ã£o**: 
1. Aguarde CI/CD completar (veja em GitHub Actions)
2. Depois force sync no ArgoCD


