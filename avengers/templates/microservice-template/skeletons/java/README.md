# ${{ values.name }}

${{ values.description }}

## Stack

- Runtime: Java ${{ values.runtimeVersion }}
- Pipeline: Azure DevOps (`azure-pipelines.yml`)

## Build local

```bash
mvn -q clean package
docker build -t ${{ values.name }}:local .
```
