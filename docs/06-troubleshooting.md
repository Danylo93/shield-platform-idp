# 06 - Troubleshooting

## S.H.I.E.L.D Platform template not visible

- Check run command includes overlay config:
  - `--config ../platform/shield-portal/config/app-config.idp.yaml`
- Import `platform/shield-portal/catalog/location-service-fastapi.yaml` manually.

## Scaffolder fails creating GitHub repo or PR

- Validate `GITHUB_TOKEN` scopes (`repo`, `workflow`, `read:org`).
- Confirm `repoUrl` and `gitopsRepoUrl` are valid `RepoUrlPicker` values.

## ArgoCD not creating apps from ApplicationSet

```bash
kubectl -n argocd get applicationsets
kubectl -n argocd describe applicationset apps-by-env
kubectl -n argocd logs deploy/argocd-applicationset-controller
```

- Ensure `REPLACE_ORG` was changed to your GitHub org.

## Crossplane claims not becoming Ready

```bash
kubectl get objectstorageclaims -A
kubectl get xobjectstorages -A
kubectl describe objectstorageclaim <name> -n <ns>
kubectl -n crossplane-system logs deploy/crossplane
```

Common causes:

- missing `aws-creds` secret
- Provider packages not healthy
- composition label mismatch (`provider`, `service`)

## Image push workflow fails on AWS

- Verify OIDC trust policy in IAM role (`AWS_ROLE_TO_ASSUME`).
- Check repo variables `AWS_REGION`, `ECR_REPOSITORY` and account permissions.

## update-gitops workflow does not open PR

- Confirm `vars.GITOPS_REPOSITORY` is set (ex: `my-org/platform-gitops`).
- Confirm `secrets.GITOPS_REPO_PAT` has write access to GitOps repo.

## No traces/logs/metrics

- Validate service env vars:
  - `OTEL_EXPORTER_OTLP_ENDPOINT`
- Check Alloy, Tempo, and Loki pods in `observability` namespace.
- Port-forward Grafana and inspect data sources.



