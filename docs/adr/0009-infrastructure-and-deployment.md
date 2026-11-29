# 0009. Infrastructure: docker compose, then Kubernetes on GKE

Status: Accepted
Date: 2026-11-02

## Context
We need a fast local setup from day 1, real Kubernetes deployment practice later, and a cloud budget of about $300 (GCP credit).

## Decision
| Stage | What |
|---|---|
| Day 1 | **Docker + docker compose**: one command starts Postgres, Redis, Kafka and the services locally |
| Weeks 6-7 | **Kubernetes**: kind locally, then **GKE** on GCP |
| With Kubernetes | **Helm** charts: one template per service, values per environment (local: 1 copy, cloud: 3). Third-party parts (Kafka, Postgres, monitoring) are installed with Helm too |
| With the cloud | **Terraform** creates the cloud infrastructure (cluster, network, storage) from code |
| Stateful parts on Kubernetes | Operators (CloudNativePG for Postgres, Strimzi for Kafka) instead of paid managed services |
| Images | GitHub Container Registry |

## Why
- docker compose is the fastest way to start; Kubernetes is what companies run in production.
- Terraform makes the cloud reproducible: `terraform destroy` when not practicing and `terraform apply` to bring it back, which protects the budget.
- Operators teach how stateful systems are run, and cost less than managed services.

## Trade-offs accepted
- Two environments (compose and Kubernetes) to keep working until local moves to kind fully.
- Running Postgres and Kafka ourselves means we handle backups, upgrades and failures (also practice).
- Helm templates add a layer of indirection over plain YAML.
