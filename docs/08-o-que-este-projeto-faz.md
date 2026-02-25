# 08 - O que este projeto faz

## Resumo

Este projeto implementa uma **IDP (Internal Developer Platform)** para padronizar criacao de servicos, provisionamento de infraestrutura e deploy em Kubernetes com GitOps.

## Problema que ele resolve

Sem IDP, cada time cria servico, pipeline, manifests e observabilidade de forma diferente.

Com esta IDP, o time ganha:

- padrao unico de servicos
- provisionamento consistente de recursos
- deploy automatizado por GitOps
- visibilidade de logs, metricas e traces desde o inicio

## Como funciona na pratica

1. Desenvolvedor abre o S.H.I.E.L.D Platform e usa um template (`service-fastapi`).
2. O template cria um novo repositorio de servico no GitHub.
3. O template abre PR no repositorio GitOps com os manifests por ambiente.
4. GitHub Actions builda a imagem e publica no registry (ECR por padrao).
5. GitHub Actions abre PR no GitOps para atualizar tag da imagem.
6. ArgoCD detecta mudanca no GitOps e sincroniza no cluster.
7. Crossplane le claims e provisiona recursos cloud (ex: bucket; db como extensao).
8. Servico sobe instrumentado para observabilidade (Prometheus, Loki, Tempo, Grafana, Alloy).

## Componentes principais

- **Portal**: S.H.I.E.L.D Platform (`avengers/`)
- **SCM e CI**: GitHub + GitHub Actions
- **GitOps**: ArgoCD (`platform/argocd/`)
- **Infra cloud-native**: Crossplane (`platform/crossplane/`)
- **Observabilidade**: Grafana, Prometheus, Loki, Tempo, Alloy (`platform/observability/`)
- **Infra cluster**: Terraform para EKS (`infra/eks/`)

## O que ja esta preparado

- Template de servico FastAPI no S.H.I.E.L.D Platform
- Estrutura GitOps por ambiente (`dev/hmg/prod`)
- Workflows CI/CD para build/push e update do GitOps
- Baseline de ArgoCD com AppProject e ApplicationSet
- XRD/Composition de ObjectStorage para AWS
- Esqueleto multi-cloud para Azure/GCP
- Stack de observabilidade com Helm values versionados

## O que e local e o que e cloud

- **Local**: valida portal, templates, ArgoCD, deploy no cluster local e observabilidade.
- **Cloud (AWS)**: habilita fluxo completo com EKS, ECR e provisionamento real via Crossplane.

## Resultado esperado para os times

- Menos tempo para subir um novo servico
- Menos erro manual de infraestrutura/deploy
- Padrao de seguranca e operacao mais consistente
- Escalabilidade da plataforma para multiplos times e ambientes



