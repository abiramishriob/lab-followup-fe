# U9 AWS deployment: design (for approval)

Status: proposal. Nothing is created in AWS by this document. Region: `us-east-1`.

## 1. What has to be true

| From   | Requirement                                                                                                                                            |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR18.1 | Front end and back end run on one AWS `demo` environment, reachable over HTTPS, deployed from CI on merge to `main`.                                   |
| NFR3   | No mark or loaded file is lost when the back end restarts. The back end stores data in one SQLite file and must run with a single worker.              |
| NFR6   | HTTPS only. No keys or credentials in either repo. The API refuses `*` as an allowed origin, so the front end origin must be named.                    |
| NFR8   | Auto-deploy on merge to `main`, a smoke check after each deploy, rollback by redeploying the previous commit-tagged build, tried once before the demo. |
| NFR9   | The back end logs every request and load. Logs must be kept somewhere readable.                                                                        |
| Brief  | GitHub Actions with OIDC, builds tagged with the commit, single user, synthetic data, cheap, first to cut.                                             |

**Users:** one, the care coordinator. There is no login and there are no user roles, so no Cognito or role groups are planned. The clinician is data in the file and a filter on the worklist, not a user. The only access control is AWS-side (OIDC deploy roles, the instance role and the CloudFront-only security group).

The SQLite file is the deciding constraint: the back end needs a disk that survives a restart and is not shared between instances.

## 2. Decision

```mermaid
flowchart LR
  U[Browser] -->|HTTPS| CF1[CloudFront: web]
  U -->|HTTPS| CF2[CloudFront: api]
  CF1 --> S3[(S3: front end build)]
  CF2 -->|HTTP, CloudFront only| EC2[EC2 t4g.micro: back end in Docker]
  EC2 --- EBS[(EBS: SQLite file)]
  EC2 -->|original upload| S3F[(S3: uploaded files)]
  EC2 -->|logs| CW[CloudWatch Logs]
  GH[GitHub Actions, OIDC] -->|push image| ECR[(ECR)]
  GH -->|run command| SSM[SSM] --> EC2
  GH -->|sync and invalidate| S3
```

Text version: the browser reaches two CloudFront addresses over HTTPS. One serves the static front end from a private S3 bucket. The other forwards API calls to a single EC2 instance running the back end in Docker, with its SQLite file on a separate encrypted EBS volume. Each uploaded result file is also kept in a second private S3 bucket. GitHub Actions deploys both through OIDC roles.

- **Front end:** private S3 bucket behind CloudFront (origin access control), HTTPS redirect, TLS 1.2 minimum, unknown paths return `index.html` so deep links such as `/worklist` work.
- **Back end:** Docker container on one EC2 `t4g.micro`, started with `--workers 1`. SQLite lives on a separate encrypted gp3 volume mounted at `/data`, kept (snapshotted) if the stack is deleted.
- **Uploaded files (S3):** a second private, encrypted bucket with public access blocked, versioning on. The back end saves each uploaded CSV there under a generated key (date and upload id) after it is parsed, and the key is stored with the load record. The instance role may only put and get in this bucket, no keys. This is a small back end change (a `boto3` upload, off when no bucket is configured so local runs and tests are unchanged), done as its own PR. The bucket is kept if the stack is deleted.
- **HTTPS for the API:** a second CloudFront distribution in front of the instance, using its free `*.cloudfront.net` certificate. No domain name is needed. Caching is off, all methods and the multipart upload are forwarded.
- **Network:** the instance security group allows port 80 only from the CloudFront origin-facing prefix list. No SSH. Access for operators is SSM Session Manager. IMDSv2 required.
- **Config, not secrets:** an SSM parameter holds the allowed origin (the front end address) and the API address. The front end is built with `VITE_API_BASE_URL` set to the API address.
- **Logs:** the Docker `awslogs` driver sends the back end's JSON logs to CloudWatch Logs, 14 days retention.
- **Infrastructure as code:** one CloudFormation template in the back end repo (`infra/demo.yaml`), so the whole environment is created and deleted with one command and nothing is clicked by hand.

## 3. Alternatives considered

| Option                                     | Why not                                                                                                                                                                                         |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App Runner or ECS Fargate for the back end | Disk is not durable (App Runner) or needs EFS, and SQLite on a network file system risks locking and corruption. Would force a move to RDS, which is a design change beyond NFR6 and the brief. |
| Lambda plus API Gateway                    | Same disk problem, plus a code change for the handler.                                                                                                                                          |
| ALB with ACM certificate                   | Needs a domain name, and costs about $16 a month more. Good upgrade later.                                                                                                                      |
| Amplify Hosting for the front end          | Hides the OIDC and rollback steps the brief asks us to show, and adds a second deploy path.                                                                                                     |
| RDS Postgres                               | Clean durability, but changes storage code in U1 to U4 and tests. Out of scope for a demo.                                                                                                      |

## 4. Deploy flow (on merge to `main`)

**Back end repo**

1. CI is green (existing `ci.yml`). Then a deploy job assumes the back end OIDC role.
2. Build the Docker image, push to ECR tagged with the full commit SHA (plus `latest-demo`).
3. SSM Run Command on the instance: pull that tag, stop the old container, start the new one with the `/data` volume and the SSM config values.
4. Smoke check (below). If it fails, the job redeploys the previous tag and fails the run.

**Front end repo**

1. CI is green. Deploy job assumes the front end OIDC role.
2. Build with `VITE_API_BASE_URL` read from SSM. Upload to `releases/<sha>/` in S3, then sync that release to `live/`, then invalidate CloudFront.
3. Smoke check: open the front end address, expect the app shell, and run the same API check.

**Smoke check (NFR8):** `GET /health`, then load `skeleton-5-rows.csv` with Add on top through the API address, then `GET /worklist` returns rows. The 5 smoke rows stay in the demo data, so the demo starts with Clear existing, as the demo script already does.

## 5. Rollback

- **Back end:** re-run the deploy workflow with an earlier SHA (`workflow_dispatch` input). It pulls that tag and restarts. Data is untouched because it is on the volume.
- **Front end:** re-run with an earlier SHA. It syncs `releases/<sha>/` to `live/` and invalidates.
- A one-page runbook goes in each repo, and the rollback is tried once before the demo (NFR8).

## 6. Security

- OIDC only. Each role trusts exactly one repository and the `main` branch (and the `demo` GitHub environment). No access keys are stored anywhere.
- Back end role: push to one ECR repo, run commands on this one instance, read this stack's parameters. Front end role: write to one bucket, invalidate one distribution, read two parameters. Nothing else.
- Both S3 buckets block all public access. EBS and S3 are encrypted. ECR scans on push.
- The one leg that is not HTTPS is CloudFront to the instance inside AWS, limited to CloudFront by the security group. Moving it to HTTPS needs a domain and certificate (the ALB option above).
- No patient data beyond synthetic data (NFR4). CloudWatch logs carry patient IDs only, as the back end already does.

## 7. Cost (estimate, check before creating)

About $10 to $13 a month while running: EC2 `t4g.micro` about $6, public IPv4 about $3.7, EBS about $1, CloudWatch Logs, ECR and the two S3 buckets pennies, CloudFront within the free tier at demo traffic. Deleting the stack stops it. These figures come from public list prices as I know them, not from a live quote.

## 8. Work, as separate PRs

1. **This design** (front end repo, docs only).
2. **Back end repo, uploads to S3:** save the original file to the bucket when `RESULTLOOP_UPLOAD_BUCKET` is set, with tests (bucket mocked). No AWS call.
3. **Back end repo:** `infra/demo.yaml`, a `Dockerfile`, the deploy workflow, the rollback runbook. Nothing deployed.
4. **Front end repo:** deploy workflow and runbook.
5. **Bootstrap and first deploy:** only after your go-ahead (section 9). Then rehearse rollback.

## 9. What I need from you

1. **Approve this design**, or say what to change (for example a custom domain and ALB instead of the second CloudFront).
2. **Go-ahead for step 4 separately.** I will not run any AWS command, create any resource, or use any credentials before that. The bootstrap command needs an AWS login of your own (for example SSO), not the keys pasted earlier, which should be rotated.
3. **Facts I need then:** the AWS account to use (kept in a GitHub variable, not in the repo), whether the account already has a GitHub OIDC provider, and which VPC and public subnet in `us-east-1` (the default VPC is fine).
