# U9 AWS deployment: design (for approval)

Status: proposal, design only. Nothing is created or deployed by this document, and it adds no deploy code. Region: `us-east-1`. It follows the approved "Lab results follow-up: AWS architecture" diagram, with one stated demo exception (section 5).

## 1. What has to be true

| From   | Requirement                                                                                          |
| ------ | ---------------------------------------------------------------------------------------------------- |
| FR18.1 | Front end and back end run on one AWS `demo` environment, deployed from CI on merge to `main`.       |
| NFR3   | No mark or loaded file is lost when the back end restarts.                                           |
| NFR6   | HTTPS to the user, no keys in either repo, the API names its allowed origin (`*` is refused).        |
| NFR8   | Auto-deploy on merge, a smoke check after each deploy, rollback to the previous commit-tagged build. |
| NFR9   | Requests and loads are logged and the logs are readable.                                             |
| Brief  | GitHub Actions with OIDC, builds tagged with the commit, managed services only.                      |

## 2. Target architecture (from the approved diagram)

```mermaid
flowchart LR
  U[Browser] -->|HTTPS| CF[CloudFront + WAF]
  CF -->|static files| S3W[(S3: React app)]
  CF -->|/api, HTTP| ALB[Application Load Balancer]
  ALB --> API[ECS Fargate: FastAPI, private subnets]
  API --> RDS[(RDS PostgreSQL)]
  API --> S3R[(S3: report files, SSE)]
  API --> SM[Secrets Manager: DB credentials]
  API -->|email alerts| SES[SES]
  EB[EventBridge hourly] --> LM[Lambda: overdue sweep] -->|call API| ALB
  COG[Cognito: login, 3 role groups] -.->|JWT| API
  GH[GitHub Actions, OIDC] --> ECR[(ECR)] --> API
  API -->|logs, alarms| CW[CloudWatch]
```

| Piece                           | Role                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------- |
| CloudFront + WAF                | One public HTTPS address. Serves the React app from S3 and forwards `/api/*` to the ALB.          |
| S3 (app bucket)                 | Private bucket with the React build. Reachable only through CloudFront (OAC).                     |
| ALB                             | Receives API traffic from CloudFront and spreads it to Fargate tasks. Health check `GET /health`. |
| ECS Fargate                     | FastAPI container in private subnets. Rolling update on each deploy.                              |
| RDS PostgreSQL                  | Replaces the SQLite file. Backups on.                                                             |
| S3 (report files bucket)        | Stores each uploaded result file, server-side encrypted, public access blocked.                   |
| Secrets Manager                 | Holds the database credentials. Injected into the task, never in the repo.                        |
| Cognito                         | Login with three role groups (lab assistant, clinician, coordinator). API checks the JWT.         |
| Lambda + EventBridge            | Hourly sweep that flags overdue results by calling the API.                                       |
| SES                             | Email alert to a clinician.                                                                       |
| GitHub Actions, ECR, CloudWatch | Build, tag with the commit SHA, push, rolling deploy, logs and alarms.                            |

How the browser reaches the API: the front end is built with `VITE_API_BASE_URL` set to the CloudFront address plus `/api`. A CloudFront function removes the `/api` prefix before the request reaches the ALB, because the API routes are at the root (`/worklist`, `/marks`). The browser then talks to one origin, so there is no cross-origin traffic, and the API's allowed origin is that one CloudFront address.

## 3. Gaps between the diagram and the code today

The diagram describes more than U1 to U8 built. These are design and code work, not hosting:

| Diagram item      | Code today                                    | Needed (separate unit)                                           |
| ----------------- | --------------------------------------------- | ---------------------------------------------------------------- |
| RDS PostgreSQL    | SQLite file via SQLAlchemy Core               | Storage change to Postgres, migrations, tests on Postgres (U10). |
| S3 report files   | Uploaded CSV is parsed and discarded          | Store the original file in S3 and keep its key (U11).            |
| Cognito and JWT   | No login, no roles                            | Login screen, JWT check, role rules (U11).                       |
| Lambda sweep, SES | Overdue is worked out when the worklist loads | Scheduled sweep endpoint and email sending (U12).                |
| WAF               | None                                          | Hosting only, no code. Included in this design.                  |

This design covers hosting. Until U10 is built the back end cannot run on Fargate with a durable store, so the first deploy is blocked on U10. The order is a decision for you, see section 8.

## 4. Deploy flow (design, no workflow code yet)

- **Back end on merge:** CI green, OIDC role, build image, push to ECR tagged with the commit SHA, register a new ECS task definition, rolling update behind the ALB. The ECS circuit breaker rolls back automatically if new tasks fail the health check.
- **Front end on merge:** CI green, OIDC role, build, upload to `releases/<sha>/` in the app bucket, sync to `live/`, invalidate CloudFront.
- **Smoke check:** `GET /api/health`, load `skeleton-5-rows.csv` with Add on top, `GET /api/worklist` returns rows. The 5 smoke rows stay, so the demo starts with Clear existing.
- **Rollback:** re-run the deploy with an earlier SHA. Database contents are untouched. A short runbook is written per repo and the rollback is tried once before the demo.
- **Infrastructure as code:** CloudFormation, one stack per concern (network, data, app, edge), so each can be reviewed and deleted on its own.

## 5. Security

- OIDC only. Each role trusts one repository, the `main` branch and the `demo` environment. No access keys anywhere.
- Fargate tasks and RDS sit in private subnets. RDS accepts connections only from the task security group. S3 buckets block public access and are encrypted. ECR scans on push.
- WAF on the CloudFront distribution with the AWS managed common rules.
- **Demo exception, needs your acceptance:** you chose HTTP only for the load balancer, because an HTTPS listener needs a domain and certificate. To keep the browser on HTTPS, CloudFront terminates TLS and talks to the ALB over HTTP inside AWS. The ALB security group allows only the CloudFront origin-facing prefix list, so nobody can reach it directly. This does not meet NFR6 for real patient data, so it is acceptable only with synthetic data. A domain and ACM certificate fixes it later.
- Cognito's built-in ALB authentication needs an HTTPS listener, so login is checked in the API through the JWT, as in the diagram.

## 6. Cost (rough estimate, not a live quote)

About $100 to $130 a month in `us-east-1`: NAT gateway about $33 plus data, ALB about $17, RDS `db.t4g.micro` single-AZ about $12 (Multi-AZ about double), Fargate small task about $9, WAF about $6 plus requests, and a few dollars for Secrets Manager, Cognito, SES, Lambda, S3, ECR and CloudWatch. Delete the stacks when not demoing. The earlier small EC2 design was about $10 to $13 a month.

## 7. Work, as separate PRs

1. **This design** (docs only). No workflows, no templates, no AWS calls.
2. **U10:** storage on PostgreSQL (back end repo). Needed before any deploy.
3. **U11:** report files in S3, Cognito login and roles.
4. **U12:** overdue sweep and email alerts.
5. **Infrastructure and deploy code:** CloudFormation stacks, Dockerfile, deploy workflows, runbooks. Written only after you ask for it.
6. **Bootstrap and first deploy:** only after a separate go-ahead from you. No AWS command or credential is used before that.

## 8. What I need from you

1. **Approve this design**, including the HTTP-only ALB leg inside AWS for synthetic data.
2. **Order:** U10 to U12 before any deploy, or deploy a slice earlier? The Fargate and RDS design cannot run today's SQLite code.
3. **Later, for the bootstrap:** the AWS account (kept in a GitHub variable, not in the repo), whether it has a GitHub OIDC provider, and your own AWS login (for example SSO). The keys pasted earlier should be rotated and will not be used.
