# S.H.I.E.L.D Platform

Plataforma interna de developer self-service com GitOps, templates de repositorio e padronizacao de entrega.

## Visao geral

A **S.H.I.E.L.D Platform** acelera o provisionamento de novos servicos com:

- portal interno para criacao de componentes
- repositorio criado automaticamente no Azure DevOps
- pipeline padrao (`azure-pipelines.yml`)
- fluxo GitOps para entrega em Kubernetes
- base para observabilidade, seguranca e governanca

## Stack principal

- Portal: `avengers/` (interface customizada S.H.I.E.L.D)
- GitOps: ArgoCD
- IaC: Crossplane
- Cloud padrao: AWS (estrutura preparada para multicloud)
- CI/CD: Azure Pipelines (template atual de repositorio)

## Execucao local rapida

```bash
cd /d/Desenvolvimento/Projetinhos/mayday-idp
cp .env.local.example .env.local

docker compose -f docker-compose.local.yml up -d --build
```

Acesso:

- Portal: `http://localhost:3000`
- Backend API: `http://localhost:7007`

## Login local para testes

- `admin / admin123` (perfil DevOps)
- `user / user123` (perfil Desenvolvedor)

Pode usar Azure AD tambem, configurando variaveis de ambiente do provider Microsoft.

## Documentacao

- `docs/01-overview.md`
- `docs/02-setup-local.md`
- `docs/03-setup-aws.md`
- `docs/04-create-service.md`
- `docs/05-multicloud.md`
- `docs/06-troubleshooting.md`
- `docs/07-runbook-local-vs-cloud.md`
- `docs/08-o-que-este-projeto-faz.md`
