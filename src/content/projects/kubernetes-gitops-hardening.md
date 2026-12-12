---
title: GitOps Delivery & Hardening on Kubernetes with ArgoCD
summary: Declarative, pull-based Kubernetes deployments with ArgoCD, enforced Pod Security Standards, default-deny network policies, Kyverno admission policies and Prometheus/Grafana monitoring — all managed from Git.
problem: Deployments were run with ad-hoc kubectl commands, so cluster state drifted from Git and workloads ran as root with unrestricted network access.
status: planned
featured: true
order: 3
category: Kubernetes & GitOps
tags: [Kubernetes, ArgoCD, Helm, Kyverno, Prometheus, Grafana, Kustomize]
securityBadges: [Pod Security Standards, NetworkPolicies, Kyverno policies]
ciBadges: [GitOps auto-sync, Drift detection, Image digest pinning]
repoUrl: https://github.com/Dr-web237/k8s-gitops-platform
publishDate: 2026-12-01
---

<!--
  TEMPLATE NOTE — update with your cluster details (kind / k3s / EKS), screenshots of
  ArgoCD and Grafana, and real measurements.
-->

## The Problem

Releases were applied with `kubectl apply` from engineers' laptops. Nobody could tell whether the cluster matched what was in Git, rollbacks were manual, and a quick audit showed **containers running as root, no resource limits, and every pod able to reach every other pod**.

**Goal:** Git becomes the **single source of truth** for cluster state, every workload meets a security baseline by default, and the team can *see* the health of what is running.

## Architecture Diagram

```mermaid
flowchart LR
  dev([Developer]) -->|PR: bump image tag| cfg[(Config repo<br/>Helm values · Kustomize)]
  ci["CI pipeline<br/>build · scan · push"] -->|image by digest| reg[(Registry)]
  ci -->|automated PR| cfg

  subgraph K8S["Kubernetes cluster"]
    direction TB
    argo["ArgoCD<br/>app-of-apps"]
    kyv["Kyverno<br/>admission control"]
    subgraph NS["Namespace: app (PSS restricted)"]
      deploy["Deployment<br/>non-root · read-only FS"]
      np{{"NetworkPolicy<br/>default deny"}}
    end
    subgraph MON["Namespace: monitoring"]
      prom["Prometheus"] --> graf["Grafana"]
      am["Alertmanager"]
    end
    argo -->|sync| kyv -->|admit / reject| deploy
    prom -. scrape .-> deploy
    prom --> am
  end

  argo -->|pull & reconcile| cfg
  reg --> deploy
```

## Tech Stack

| Concern | Choice |
| --- | --- |
| GitOps controller | ArgoCD (app-of-apps pattern, auto-sync + self-heal) |
| Packaging | Helm charts with per-environment values; Kustomize overlays |
| Workload security | Pod Security Admission (`restricted`), `securityContext` hardening |
| Network security | Kubernetes NetworkPolicies (default-deny + explicit allows) |
| Policy-as-code | Kyverno (validate + mutate policies) |
| Observability | kube-prometheus-stack: Prometheus, Grafana, Alertmanager |
| Local / cloud cluster | kind or k3d locally; EKS for the cloud variant |

## Implementation & Security Controls

### GitOps workflow
- A **config repository** holds the desired state; ArgoCD pulls and reconciles it — the cluster never needs inbound access from CI.
- `selfHeal: true` reverts manual `kubectl` changes; drift is visible in the ArgoCD UI.
- CI opens an automated PR that bumps the image **digest**, so every production change is reviewed and revertible with `git revert`.

### Pod Security Standards
```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: app
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/audit: restricted
```
Every workload sets `runAsNonRoot: true`, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, drops all capabilities and uses the `RuntimeDefault` seccomp profile.

### Network policies
A namespace-wide **default-deny** for ingress and egress, followed by narrow allow rules: ingress-controller → app on its service port, app → database, and DNS egress to `kube-system`.

### Kyverno admission policies
- Require CPU/memory **requests and limits**.
- Disallow the `:latest` tag; require images from the approved registry.
- Require standard labels (`app.kubernetes.io/name`, `owner`).

### Monitoring & alerting
kube-prometheus-stack is itself deployed by ArgoCD. Dashboards cover the **golden signals** (latency, traffic, errors, saturation); alerts fire on crash-looping pods, high error rates and ArgoCD apps that are `OutOfSync` or `Degraded`.

## Key Outcomes

<!-- TODO: replace targets with measured results once implemented. -->

| Metric | Target |
| --- | --- |
| Deployments via `kubectl` from laptops | 0 — Git is the only path to production |
| Rollback time | < 2 minutes (`git revert` → auto-sync) |
| Workloads passing PSS `restricted` | 100% |
| Pod-to-pod traffic without an explicit policy | Denied by default |

**Repository:** [github.com/Dr-web237/k8s-gitops-platform](https://github.com/Dr-web237/k8s-gitops-platform)
