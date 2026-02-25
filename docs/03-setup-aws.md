# 03 - Setup AWS (EKS + ArgoCD + Crossplane + Observability)

## 1) Provision EKS

```bash
cd infra/eks
cp terraform.tfvars.example terraform.tfvars
terraform init
terraform apply
aws eks update-kubeconfig --region us-east-1 --name mayday-idp
```

## 2) Install ArgoCD

```bash
helm repo add argo https://argoproj.github.io/argo-helm
helm repo update
kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install argocd argo/argo-cd -n argocd -f platform/argocd/helm/argocd/values.yaml
kubectl apply -f platform/argocd/projects/dev.yaml
kubectl apply -f platform/argocd/projects/hmg.yaml
kubectl apply -f platform/argocd/projects/prod.yaml
kubectl apply -f platform/argocd/applicationsets/apps-by-env.yaml
```

## 3) Install Crossplane

```bash
helm repo add crossplane-stable https://charts.crossplane.io/stable
helm repo update
kubectl create namespace crossplane-system --dry-run=client -o yaml | kubectl apply -f -
helm upgrade --install crossplane crossplane-stable/crossplane -n crossplane-system -f platform/crossplane/helm/crossplane/values.yaml

kubectl apply -f platform/crossplane/providers/aws/provider-s3.yaml
kubectl apply -f platform/crossplane/providers/aws/provider-rds.yaml
kubectl apply -f platform/crossplane/providers/aws/providerconfig.yaml

kubectl apply -f platform/crossplane/xrd/objectstorage/xrd.yaml
kubectl apply -f platform/crossplane/compositions/objectstorage/aws/composition.yaml
kubectl apply -f platform/crossplane/xrd/database/xrd.yaml
```

## 4) Install observability stack

```bash
kubectl create namespace observability --dry-run=client -o yaml | kubectl apply -f -

helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

helm upgrade --install kube-prometheus-stack prometheus-community/kube-prometheus-stack -n observability -f platform/observability/kube-prometheus-stack/values.yaml
helm upgrade --install loki grafana/loki -n observability -f platform/observability/loki/values.yaml
helm upgrade --install tempo grafana/tempo -n observability -f platform/observability/tempo/values.yaml
helm upgrade --install alloy grafana/alloy -n observability -f platform/observability/alloy/values.yaml
```


