# ${{ values.name }}

${{ values.description }}

## Stack

- Runtime: Python ${{ values.runtimeVersion }}
- Pipeline: Azure DevOps (`azure-pipelines.yml`)

## Build local

```bash
python -m venv .venv
. .venv/Scripts/activate
pip install -r requirements.txt
python app/main.py
```
