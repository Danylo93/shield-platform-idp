# 01 - Overview

## Architecture

- **Portal**: S.H.I.E.L.D Platform (`avengers/`) with Scaffolder template `service-fastapi`.
- **SCM/CI**: GitHub + GitHub Actions.
- **GitOps**: ArgoCD + `platform-gitops` repository.
- **Infra provisioning**: Crossplane claims and compositions.
- **Cloud default**: AWS (EKS + ECR + S3/RDS), with Azure/GCP placeholders.
- **Observability**: Grafana, Alloy, Prometheus, Loki, Tempo.

## End-to-end flow

1. Developer uses S.H.I.E.L.D Platform template `service-fastapi`.
2. S.H.I.E.L.D Platform creates service repository from skeleton.
3. S.H.I.E.L.D Platform opens PR in GitOps repo with:
   - `apps/<service>/dev|hmg|prod`
   - `claims/<service>/dev|hmg|prod`
4. GitHub Actions builds and pushes image (ECR by default).
5. GitHub Actions opens PR in GitOps repo to bump image tag.
6. ArgoCD ApplicationSet discovers `apps/*/*` and syncs to cluster.
7. Crossplane reconciles claims and provisions cloud resources.
8. Service exports traces/logs/metrics to observability stack.

## New platform folders

- `platform/shield-portal`
- `platform/argocd`
- `platform/crossplane`
- `platform/observability`
- `infra/eks` (+ placeholders in `infra/azure` and `infra/gcp`)
- `avengers/templates/service-fastapi`



