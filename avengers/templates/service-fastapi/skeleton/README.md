# ${{ values.name }}

${{ values.description }}

## Local run

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8080
```

## Test

```bash
pytest -q
```

## Container

```bash
docker build -t ${{ values.name }}:local .
docker run --rm -p 8080:8080 ${{ values.name }}:local
```

## Helm

Chart files are in `helm/`.

- `values-dev.yaml`
- `values-hmg.yaml`
- `values-prod.yaml`

## Observability

- Traces via OTLP to Tempo
- Logs as JSON (for Alloy/Loki)
- Metrics at `/metrics` for Prometheus
