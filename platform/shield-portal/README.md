# S.H.I.E.L.D Platform Overlay

This directory contains additive portal configuration for the IDP target architecture.

## What is included

- `config/app-config.idp.yaml`: overlay config for Azure DevOps integration, catalog templates, Kubernetes, and ArgoCD integration.
- `catalog/location-service-fastapi.yaml`: catalog Location entity for the service template.

## How to use

Run the portal with both the current config and this overlay:

```bash
yarn --cwd avengers start --config ../../app-config.yaml --config ../../../platform/shield-portal/config/app-config.idp.yaml
```

For production, merge the same sections into your production config and provide environment variables.

## Required environment variables

- `AZURE_TOKEN`
- `ARGOCD_BASE_URL`
- `ARGOCD_AUTH_TOKEN`
- `K8S_API_SERVER`
- `K8S_CLUSTER_NAME`
- `K8S_CLUSTER_AUTH_TOKEN`
