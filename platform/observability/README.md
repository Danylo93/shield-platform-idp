# Observability Platform Layer

This folder provides Helm values for:

- Prometheus + Grafana (`kube-prometheus-stack`)
- Loki
- Tempo
- Alloy

## Install

```bash
kubectl create namespace observability --dry-run=client -o yaml | kubectl apply -f -

helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

helm upgrade --install kube-prometheus-stack prometheus-community/kube-prometheus-stack \
  -n observability \
  -f platform/observability/kube-prometheus-stack/values.yaml

helm upgrade --install loki grafana/loki \
  -n observability \
  -f platform/observability/loki/values.yaml

helm upgrade --install tempo grafana/tempo \
  -n observability \
  -f platform/observability/tempo/values.yaml

helm upgrade --install alloy grafana/alloy \
  -n observability \
  -f platform/observability/alloy/values.yaml
```

## Access

```bash
kubectl -n observability port-forward svc/kube-prometheus-stack-grafana 3001:80
```

Grafana: `http://localhost:3001`
