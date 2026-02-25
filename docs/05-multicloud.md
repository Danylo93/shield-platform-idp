# 05 - Multi-cloud Strategy

## Principle

Keep developer contract stable and vary provider implementation under platform layers.

Stable contracts:

- S.H.I.E.L.D Platform template inputs (`cloudProvider`, `region`, `enableDb`)
- Crossplane Claims (`ObjectStorageClaim`, `DatabaseClaim`)
- GitOps folder structure (`apps/<service>/<env>`, `claims/<service>/<env>`)

## AWS default

- Infra: `infra/eks`
- Registry: ECR via OIDC in workflow `image-build-push.yaml`
- Object storage composition: `platform/crossplane/compositions/objectstorage/aws/composition.yaml`

## Azure and GCP extension points

- Infra placeholders: `infra/azure`, `infra/gcp`
- Crossplane provider placeholders: `platform/crossplane/providers/azure`, `platform/crossplane/providers/gcp`
- Composition placeholders:
  - `platform/crossplane/compositions/objectstorage/azure/composition-placeholder.yaml`
  - `platform/crossplane/compositions/objectstorage/gcp/composition-placeholder.yaml`
  - `platform/crossplane/compositions/database/*-composition-placeholder.yaml`

## Registry portability in CI

Workflow supports:

- `REGISTRY_PROVIDER=aws` (default)
- `REGISTRY_PROVIDER=azure`
- `REGISTRY_PROVIDER=gcp`

Configure provider-specific `vars` and `secrets` in GitHub repository/environment.


