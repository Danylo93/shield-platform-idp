# Crossplane Platform Layer

This folder contains Crossplane baseline assets for multi-cloud IDP provisioning.

## Included

- Crossplane helm values: `helm/crossplane/values.yaml`
- Providers:
  - AWS active: `providers/aws/*`
  - Azure/GCP placeholders: `providers/azure`, `providers/gcp`
- XRD and composition for ObjectStorage:
  - `xrd/objectstorage/xrd.yaml`
  - `compositions/objectstorage/aws/composition.yaml`
- Database extension skeleton:
  - `xrd/database/xrd.yaml`
  - `compositions/database/*`
- Example claims by environment: `claims/dev|hmg|prod`

## Install Crossplane

```bash
helm repo add crossplane-stable https://charts.crossplane.io/stable
helm repo update

kubectl create namespace crossplane-system --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install crossplane crossplane-stable/crossplane \
  -n crossplane-system \
  -f platform/crossplane/helm/crossplane/values.yaml
```

## Install providers and APIs

```bash
kubectl apply -f platform/crossplane/providers/aws/provider-s3.yaml
kubectl apply -f platform/crossplane/providers/aws/provider-rds.yaml
kubectl apply -f platform/crossplane/providers/aws/providerconfig.yaml

kubectl apply -f platform/crossplane/xrd/objectstorage/xrd.yaml
kubectl apply -f platform/crossplane/compositions/objectstorage/aws/composition.yaml
kubectl apply -f platform/crossplane/xrd/database/xrd.yaml
```

## Credentials

Create AWS credentials secret before using `aws-default` ProviderConfig:

```bash
kubectl -n crossplane-system create secret generic aws-creds \
  --from-file=creds=./aws-provider-creds.txt
```

`aws-provider-creds.txt` format (placeholder):

```ini
[default]
aws_access_key_id = REPLACE_ME
aws_secret_access_key = REPLACE_ME
```

Use IRSA/Workload Identity in production instead of static keys.
