# Yun Long Chong
**Senior Software Engineer | Distributed Systems & Full-Stack | Former Engineering Lead**  
Singapore · chong.yunlong@gmail.com · [linkedin.com/in/chongyl](https://www.linkedin.com/in/chongyl/) · [github.com/clouddra](https://github.com/clouddra)

---

## Technical Skills

- **Languages:** Kotlin, Java, TypeScript, JavaScript, Python, SQL
- **Backend & Distributed Systems:** Temporal, Spring Boot, Node.js, GraphQL (Relay, DataLoaders), gRPC, FastAPI, Kafka, Apache Flink, Microservices, Event-Driven Architecture
- **Frontend & Testing:** React, Next.js, Redux Toolkit, Tailwind CSS, Playwright, BDD / E2E Automation
- **Cloud, Data & AI Tooling:** Kubernetes, Docker, AWS, GCP, Terraform, PostgreSQL, Trino/Presto, DuckDB-Wasm, Prometheus, LangChain, RAG, MCP Servers, LLM Agent Workflows

---

## Experience

### Airwallex — Lending
**Senior Software Engineer** · Singapore · *Sep 2024 – Present*

- Architected and led delivery of a greenfield collections service with cross-team CRM integration. Automated delinquency tracking, repayment plans, installment retries, write-off workflows, and isolated headless-Chromium PDF statements.
- Originated system architecture and RFCs across 4 domains (Lending, Payments, Issuing, Risk) for instant supplier funding, embedded credit cards, and Plaid bank-data underwriting. Shipped staging stubs to unblock partner teams in parallel.
- Owned flexible statement cycles end-to-end across distributed services and migrated 5+ services to a single authoritative statement service on Temporal.
- Led backend delivery of automated credit-to-disbursement underwriting using a zero-downtime coexistence schema strategy, and shipped multi-currency automatic card repayments.
- Unified fragmented REST endpoints into a Relay-compliant GraphQL layer with DataLoaders and typesafe Kotlin generators to reduce mobile latency. Built idempotent multi-tenant spend-limit APIs (atomic delta adjustments, read-your-write consistency) and cross-region routing across SG, HK, and US data centers.
- Built Okta-authenticated internal MCP servers and CLIs, including a log-query MCP and an AI coding-agent CLI/MCP bridge. Operationalized an AI on-call debugging agent resolving 50%+ of lending incidents and integrated Lending into the customer-facing AI copilot.
- Optimized E2E integration test (BDD) pipelines to cut CI runtimes by 32–59% and standardized Docker Compose local dev environments. Saved ~80% effort on a domain-wide logging migration using reusable AI prompts adopted across teams (Company Hackathon Honorable Mention).
- Led an object-level authorization (BOLA) security audit and remediation across 147 endpoints in 6 services, and coordinated PostgreSQL 17 upgrades across lending teams.

*Tech Stack: Kotlin, Java, Temporal, PostgreSQL, GraphQL, gRPC, Kafka, React, TypeScript, Kubernetes, Docker*

---

### GIC — Investment Insights Group
**Vice President** · Singapore · *May 2023 – Sep 2024*

- Architected internal investment analysis platforms using LLMs and vector stores to build chat agents that extract insights from proprietary Private Equity datasets.
- Offloaded heavy client-side analytics to the browser with DuckDB-Wasm, cutting backend API latency by 70% while improving UI responsiveness and reliability.
- Optimized CI/CD pipelines for a large-scale JavaScript codebase, cutting build times 4× (from 20 minutes to 5 minutes) and accelerating deployment velocity.
- Diagnosed cross-border network routing bottlenecks and implemented compression techniques that cut overseas office bandwidth consumption by 30%+.

*Tech Stack: Python, FastAPI, React, TypeScript, DuckDB-Wasm, Kubernetes, LangChain*

---

### GoTo Financial — Commerce Enablement (Moka POS)
**Lead Software Engineer** · Singapore · *Jun 2021 – Apr 2023*

- Managed a cross-functional team of ~10 engineers across Backend, Web, iOS, and Android to deliver the *Bundle Package* module for Moka POS in 6 months.
- Led a codebase modernization migrating 4,000+ JavaScript files to TypeScript for the *Backoffice* web platform, improving type safety, maintainability, and release reliability.
- Cut end-to-end browser test execution time 5× by migrating the test suite from Selenium to Playwright, tightening CI feedback loops.
- Built real-time data processing pipelines with Apache Flink and Kafka, establishing reusable Helm charts, CI/CD templates, and automated Kafka Connect operations.
- Elevated frontend engineering standards across the org by introducing OpenAPI client generation, Redux Toolkit, and Tailwind CSS, cutting boilerplate and runtime errors.

*Tech Stack: Java, Spring Boot, TypeScript, React, Python, Apache Flink, Kafka, Kubernetes, Playwright*

---

### Indeed — Careers
**Senior Software Engineer** · Singapore · *Apr 2019 – Jun 2021*

- Architected and shipped *Careers Explorer* — Indeed's first large-scale public-facing Node.js application — scaling it to 2M+ monthly views.
- Led a squad of 4 engineers from concept to launch in 3 months, establishing production monitoring, CDN integration, and CI/CD pipelines.
- Modernized the *Indeed Certifications* platform from legacy Django templates to a decoupled React and Spring Boot architecture, improving performance and iteration speed.
- Built Trino/Presto ETL pipelines to track conversion and A/B testing metrics, and coached engineers across teams on TypeScript, React, and Spring Boot API design.

*Tech Stack: Java, Spring Boot, Node.js, TypeScript, Next.js, React, Python, Trino/Presto*

---

### nuTonomy (now Motional) — Data Platform
**Senior Software Engineer** *(Sep 2018 – Apr 2019)* · **Software Engineer** *(Jan 2017 – Sep 2018)* · Singapore

- Architected a Docker-based compute orchestration platform on AWS dynamically coordinating hundreds of instances for autonomous driving ML training, footage generation, and safety simulations.
- Built and maintained a high-throughput Hadoop telemetry pipeline ingesting 4GB/min of vehicle sensor logs per car to accelerate R&D driving-scenario analysis.
- Improved 3D map annotation frame rates by 300% by engineering a custom tiling-based memory manager and garbage collector for three.js meshes.
- Replaced manual SSH deployments with one-command Terraform and AWS Serverless pipelines across backend microservices, reducing deployment errors and improving uptime.
- Pioneered .NET Core microservices on Linux, modernized the frontend stack to TypeScript and React, and deployed company-wide authentication and authorization via Auth0.

*Tech Stack: AWS, Docker, Terraform, Serverless, .NET Core, TypeScript, React, three.js, Hadoop, Python*

---

### GovTech — Government Digital Services
**Product Engineer** · Singapore · *Jan 2015 – Jan 2017*

- Re-architected Singapore's *Business Grants Portal (BGP)* into a React and Ruby on Rails single-page application, replacing legacy page-reload workflows for local businesses.
- Established a unified frontend architecture and reusable UI component patterns shared across government agencies, reducing application complexity.
- Championed TDD, pair programming, and agile delivery while mentoring new hires and vendor engineering teams.

*Tech Stack: Ruby on Rails, Ruby, React, JavaScript*

---

## Education

**National University of Singapore** — *Bachelor of Computing in Computer Science (First Class Honours)* · *2010 – 2014*  
Dean's List (3 semesters) · Specialization in Information Security & Parallel Computing  
Dissertation in Applied Cryptography published at ACM IH&MMSec '16 (*Key Aggregation for Cloud Storage*)
