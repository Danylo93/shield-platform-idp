# ${{ values.name }}

${{ values.description }}

## Stack

- Runtime: .NET 8
- Pipeline: Azure DevOps (`azure-pipelines.yml`)

## Build local

```bash
dotnet restore ./src
dotnet run --project ./src
```
