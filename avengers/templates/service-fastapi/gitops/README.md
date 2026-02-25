# GitOps payload for Backstage template

This folder is rendered by the `service-fastapi` template and used to open a PR against the GitOps repository.

Resulting structure in the target repo:

- `apps/<service>/dev|hmg|prod` with Kubernetes manifests
- `claims/<service>/dev|hmg|prod` with Crossplane claims
- Optional `claims/<service>/*/database.yaml` when `enableDb=true`
