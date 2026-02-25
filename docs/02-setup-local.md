# 02 - Setup Local (S.H.I.E.L.D Platform)

## Prerequisites

- Node.js 20+
- Yarn 4
- GitHub token with repo/workflow scope

## Environment variables

```bash
export GITHUB_TOKEN=REPLACE_ME
export GITHUB_CLIENT_ID=REPLACE_ME
export GITHUB_CLIENT_SECRET=REPLACE_ME
export GITHUB_ORG=REPLACE_ORG

export ARGOCD_BASE_URL=https://localhost:8080
export ARGOCD_AUTH_TOKEN=REPLACE_ME

export K8S_CLUSTER_NAME=local-kind
export K8S_API_SERVER=https://kubernetes.default.svc
export K8S_CLUSTER_AUTH_TOKEN=REPLACE_ME
```

## Run S.H.I.E.L.D Platform with IDP overlay config

```bash
cd avengers
yarn install
yarn start --config ../../app-config.yaml --config ../../../platform/shield-portal/config/app-config.idp.yaml
```

## Template registration

Template is available at:

- `avengers/templates/service-fastapi/template.yaml`

If your S.H.I.E.L.D Platform instance does not load it automatically, import `platform/shield-portal/catalog/location-service-fastapi.yaml` in Catalog UI.



