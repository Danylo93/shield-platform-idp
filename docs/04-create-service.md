# 04 - Create Service via S.H.I.E.L.D Platform

## 1) Create with template

In S.H.I.E.L.D Platform:

- Go to `Create`
- Select `service-fastapi`
- Fill required parameters:
  - `name`
  - `owner`
  - `envs` (`dev`, `hmg`, `prod`)
  - `region`
  - `cloudProvider` (`aws|azure|gcp`)
  - `enableDb` (`true|false`)
  - `repoUrl`
  - `gitopsRepoUrl`

## 2) Validate generated service repository

Expected contents:

- FastAPI app (`app/`)
- Helm chart (`helm/`)
- Workflows (`.github/workflows/ci.yaml`, `image-build-push.yaml`, `update-gitops.yaml`)
- `catalog-info.yaml` + TechDocs files

## 3) Validate GitOps PR

Expected structure in `platform-gitops` PR:

- `apps/<service>/dev`
- `apps/<service>/hmg`
- `apps/<service>/prod`
- `claims/<service>/dev|hmg|prod`
- optional `claims/<service>/*/database.yaml` when `enableDb=true`

## 4) Validate ArgoCD deploy

```bash
kubectl get applications -n argocd
kubectl get pods -n <service>-dev
kubectl get pods -n <service>-hmg
kubectl get pods -n <service>-prod
```

## 5) Validate observability

```bash
kubectl -n observability port-forward svc/kube-prometheus-stack-grafana 3001:80
```

Open Grafana and check:

- traces in Tempo
- logs in Loki
- metrics from `/metrics`


