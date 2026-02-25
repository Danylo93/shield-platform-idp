# ArgoCD Platform Layer

This folder contains a production-oriented ArgoCD baseline for GitOps with `platform-gitops`.

## Included

- Helm values for ArgoCD installation (`helm/argocd/values.yaml`)
- `AppProject` per environment (`projects/dev.yaml`, `projects/hmg.yaml`, `projects/prod.yaml`)
- `ApplicationSet` with discovery on `apps/*/*` (`applicationsets/apps-by-env.yaml`)

## Install

```bash
helm repo add argo https://argoproj.github.io/argo-helm
helm repo update

kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install argocd argo/argo-cd \
  -n argocd \
  -f platform/argocd/helm/argocd/values.yaml
```

## Apply projects and applicationset

```bash
kubectl apply -f platform/argocd/projects/dev.yaml
kubectl apply -f platform/argocd/projects/hmg.yaml
kubectl apply -f platform/argocd/projects/prod.yaml
kubectl apply -f platform/argocd/applicationsets/apps-by-env.yaml
```

## Notes

- Replace `REPLACE_ORG` with your GitHub organization.
- This setup assumes GitOps repository layout: `apps/<service>/<env>`.
