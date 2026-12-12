---
title: Highly Available Multi-Tier AWS Infrastructure with Modular Terraform
summary: A reusable Terraform codebase that provisions a secure, multi-AZ AWS VPC with an EKS (or ECS) workload tier and private data tier — scanned by Checkov and planned/applied through CI with remote, locked state.
problem: Infrastructure was created by hand in the AWS console — undocumented, inconsistent across environments and impossible to review or reproduce.
status: in-progress
featured: true
order: 2
category: Cloud & IaC
tags: [AWS, Terraform, VPC, EKS, ECS, IAM, Checkov, GitHub Actions]
securityBadges: [Checkov IaC scan, Least-privilege IAM, Encryption at rest]
ciBadges: [terraform plan on PR, OIDC to AWS, Remote state locking]
repoUrl: https://github.com/Dr-web237/aws-terraform-platform
publishDate: 2026-12-01
---

<!--
  TEMPLATE NOTE — update CIDRs, module names, costs and outcomes with your real values.
-->

## The Problem

An application team ran its stack on **manually created AWS resources**. Every environment was slightly different, security groups had grown to `0.0.0.0/0` rules "temporarily", and nobody could answer *"what exactly is deployed and why?"*

**Goal:** a **reproducible, reviewable and secure-by-default** AWS foundation where every change is a pull request with a visible `terraform plan` and an automated IaC security scan.

## Architecture Diagram

```mermaid
flowchart TB
  user([Users]) --> r53["Route 53"] --> alb

  subgraph VPC["VPC 10.0.0.0/16 · 3 Availability Zones"]
    direction TB
    subgraph PUB["Public subnets"]
      alb["Application Load Balancer<br/>TLS via ACM · WAF"]
      nat["NAT Gateways (per AZ)"]
    end
    subgraph APP["Private app subnets"]
      eks["EKS managed node groups<br/>or ECS Fargate services"]
    end
    subgraph DATA["Private data subnets"]
      rds[("RDS PostgreSQL<br/>Multi-AZ · KMS encrypted")]
    end
    alb --> eks
    eks --> rds
    eks --> nat
  end

  eks -.-> ecr[(ECR)]
  eks -.-> sm["Secrets Manager"]
  VPC -. flow logs .-> cw["CloudWatch Logs"]

  subgraph STATE["Terraform backend"]
    s3[("S3 state bucket<br/>versioned · encrypted")]
    lock[("State lock")]
  end
```

## Tech Stack

| Concern | Choice |
| --- | --- |
| IaC | Terraform ≥ 1.9, modular layout (`modules/` + `envs/`) |
| Networking | VPC, public / private-app / private-data subnets across 3 AZs, NAT per AZ |
| Compute | Amazon EKS (managed node groups) — ECS Fargate variant documented |
| Data | Amazon RDS PostgreSQL, Multi-AZ, KMS encryption |
| Security | IAM roles (IRSA), Security Groups, AWS WAF, Secrets Manager |
| State | S3 backend with versioning, encryption and native state locking |
| IaC scanning | Checkov, `tflint`, `terraform validate`, `terraform fmt -check` |
| CI/CD | GitHub Actions with OIDC federation to AWS |

## Implementation & Security Controls

### Module layout
```text
.
├── modules/
│   ├── network/      # VPC, subnets, route tables, NAT, flow logs
│   ├── eks/          # cluster, node groups, IRSA, add-ons
│   ├── rds/          # subnet group, parameter group, KMS key
│   └── security/     # SGs, WAF, IAM boundaries
└── envs/
    ├── staging/      # main.tf · terraform.tfvars · backend.tf
    └── production/
```
Environments compose the same modules with different variables — **no copy-pasted infrastructure**.

### Network segmentation
- Only the ALB lives in public subnets; workloads and databases have **no public IPs**.
- Security groups reference *other security groups*, not CIDR ranges (ALB → app → DB).
- VPC Flow Logs are enabled and shipped to CloudWatch.

### Identity & secrets
- CI authenticates to AWS with **GitHub OIDC** — a short-lived role scoped to one repository and branch; no access keys stored anywhere.
- Pods use **IRSA** for least-privilege AWS API access.
- Database credentials live in **Secrets Manager**, never in `tfvars`.

### Policy-as-code in the pipeline
```yaml
- name: Checkov — IaC security scan
  run: checkov -d . --framework terraform --compact --soft-fail-on LOW
```
On every pull request the workflow runs `fmt`, `validate`, `tflint` and **Checkov**, then posts the `terraform plan` as a PR comment. `apply` runs only on `main`, behind a protected environment with manual approval.

## Key Outcomes

<!-- TODO: replace targets with measured results once implemented. -->

| Metric | Target |
| --- | --- |
| Time to provision a full environment | < 25 minutes, zero console clicks |
| Environment drift | Detected by scheduled `terraform plan` |
| Checkov high-severity findings | 0 on `main` |
| Long-lived AWS keys in CI | 0 (OIDC only) |

**Trade-offs documented:** one NAT Gateway per AZ costs more but removes a cross-AZ single point of failure; a single-NAT option is exposed as a variable for non-production environments.

**Repository:** [github.com/Dr-web237/aws-terraform-platform](https://github.com/Dr-web237/aws-terraform-platform)
