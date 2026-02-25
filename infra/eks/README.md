# EKS Infrastructure (Terraform)

Minimal-cost AWS baseline for IDP:

- VPC (2 AZs, private/public subnets)
- EKS control plane
- One managed node group (default `t3.small`, min=1 max=2)

## Prerequisites

- Terraform >= 1.6
- AWS credentials configured (`aws configure` or SSO)

## Run

```bash
cd infra/eks
cp terraform.tfvars.example terraform.tfvars
terraform init
terraform plan
terraform apply
```

## Configure kubectl

```bash
aws eks update-kubeconfig --region us-east-1 --name mayday-idp
kubectl get nodes
```

## Cost notes

- Keep `desired_size = 1` for lab.
- Destroy environment when not in use:

```bash
terraform destroy
```
