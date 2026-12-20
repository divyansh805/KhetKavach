# 🌾 KhetKavach
### Winter Protection. Smarter Farm Decisions.

**An AWS-powered winter preparedness and resource decision-support platform for Indian small and marginal farmers.**

KhetKavach helps farmers make safer, more informed decisions when winter conditions threaten crops and livestock — especially when essential resources such as dry straw, mulch, fodder, coverings, labour and cash are limited.

Instead of overwhelming farmers with generic agricultural advice, KhetKavach focuses on a practical question:

> **When resources are limited, what should a farmer protect first — and what should they do next?**

---

## 🌱 The Problem

Winter brings multiple risks to small farms:

- Cold stress affecting livestock.
- Frost exposure during vulnerable crop growth stages.
- Limited availability of protective materials.
- Competition between crop and livestock resource requirements.
- Difficulty prioritising actions when time, labour and money are constrained.

Farmers need more than weather alerts. They need understandable, prioritised and actionable guidance.

## 💡 Our Solution

KhetKavach connects farm information, winter risk assessment and available resources to generate explainable protection plans.

It helps farmers understand:

1. **What to protect first** — identify high-priority crop and livestock needs.
2. **What is required** — assess resource requirements using verified rules.
3. **What is available** — account for resources already on the farm.
4. **What remains at risk** — identify resource gaps and practical next actions.

---

## ✨ Key Features

### 1. Farm Profile Management
- Guided farm profile creation and editing.
- Crop information, growth stages and cultivated area.
- Livestock details and farm resources.
- Location-aware farm information.
- Persistent profile storage through the configured backend.

### 2. Winter Resource Planner
- Deterministic, explainable winter protection rules.
- Crop and livestock priority assessment.
- Resource gap analysis.
- Categorised action sequences:
  - Immediate
  - High Priority
  - Preventive
- Visual resource analysis.

### 3. What-If Scarcity Simulator
Explore how changing resource availability affects protection priorities and action feasibility.

Farmers can simulate shortages and understand which actions remain possible without relying on fabricated savings or yield-loss estimates.

### 4. Bhasha Action Guide
- English and Hindi guidance.
- Instructions based on the same underlying planner rules.
- Browser-based text-to-speech support.
- Optional voice-assisted search and filtering.
- Text fallback when speech functionality is unavailable.

### 5. Saved Plans
- Save winter protection plan snapshots.
- Retrieve previously saved plans.
- Maintain continuity across farm planning sessions.

### 6. Interactive Live Demo
A separate illustrative farm demonstration lets visitors explore winter conditions, resource scarcity and protection decisions without modifying their own farm profile.

### 7. Accessibility
- Large-text accessibility option.
- Clear action prioritisation.
- Simple language and guided interactions.

---

## 🛡️ Agricultural Safety & Explainability

KhetKavach is designed around responsible agricultural guidance.

Its deterministic rule library includes rule identifiers, source references, regional applicability and safety notes.

The platform follows these principles:

- No invented or unverified material quantities.
- No fabricated monetary savings or crop-loss estimates.
- No guarantees of crop survival.
- No recommendation to burn agricultural waste inside closed animal shelters.
- No compromising minimum livestock welfare to protect crops.
- When a situation falls outside verified rules, the system falls back to guidance-only recommendations and appropriate KVK consultation.

**The goal is not to replace agricultural experts. It is to help farmers make better-informed decisions and recognise when expert guidance is needed.**

---

## 🏗️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| UI & Animation | Framer Motion, Lucide React |
| Data Visualisation | Recharts |
| Backend Server | Node.js, Express |
| AWS Compute | AWS Lambda, Node.js 22 |
| Database | Amazon DynamoDB |
| AWS SDK | AWS SDK for JavaScript v3 |
| Testing | Node.js Test Runner, tsx |
| Type Checking | TypeScript |

---

## ☁️ AWS Architecture

KhetKavach uses AWS Lambda and Amazon DynamoDB for cloud-backed farm data persistence.

```text
             FARMER
                |
                v
       React + TypeScript UI
                |
                v
        API Integration Layer
          src/services/api.ts
                |
                v
         AWS Lambda Function URL
                |
                v
         KhetKavach API
          lambda/index.mjs
                |
                v
          Amazon DynamoDB
                |
                v
       Persistent Farm Data
       & Saved Winter Plans
```

### AWS Components

**AWS Lambda**
- Serverless backend execution.
- Node.js 22 runtime.
- Handles application API requests.
- Uses the Lambda execution role for AWS permissions.

**Amazon DynamoDB**
- Persistent storage for farm profiles and saved plans.
- Partition key: `pk` (String).
- Sort key: `sk` (String).
- On-demand capacity configuration.

**AWS Lambda Function URL**
- Provides the HTTP API endpoint.
- CORS is configured at the Function URL level.
- The frontend communicates through the configured environment variable.

### Local and Cloud Modes

KhetKavach supports local development and cloud-backed operation.

- **Local Mode:** Uses the local application flow and browser storage where configured.
- **Cloud Mode:** Uses the configured AWS Lambda endpoint and DynamoDB persistence.

The application does not require AWS access keys to be exposed in the browser.

---

## 📁 Project Structure

```text
KhetKavach/
│
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── engine/
│   └── ...
│
├── aws/
│   └── lambda-handler.ts
│
├── lambda/
│   ├── index.mjs
│   ├── package.json
│   └── package-lock.json
│
├── server/
├── tests/
├── data/
│
├── server.ts
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 22 or compatible supported Node.js version.
- npm.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/divyansh805/KhetKavach.git
cd KhetKavach
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

For AWS-backed operation:

```env
VITE_AWS_LAMBDA_URL=YOUR_LAMBDA_FUNCTION_URL
```

For local development, the AWS endpoint can remain unconfigured.

**Never commit `.env` files, AWS credentials or private keys.**

### 4. Start the Application

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

The application workspace is available at `/app`.

---

## 🧪 Development & Verification

Run the available project checks:

```bash
# Type checking
npm run lint

# Production frontend build
npm run build

# Automated tests
npm test
```

---

## ☁️ Lambda Deployment Notes

The deployed Lambda implementation is maintained separately in the `lambda/` directory.

It contains:

- `index.mjs` — Lambda API implementation.
- `package.json` — AWS SDK dependencies.
- `package-lock.json` — dependency lockfile.

To prepare the Lambda package:

```bash
cd lambda
npm ci
```

Package the Lambda implementation together with its production dependencies for the Node.js 22 runtime, configure the Lambda execution role with the required DynamoDB permissions, and deploy it to AWS.

Configure the DynamoDB table name through the Lambda environment variable:

```text
DYNAMODB_TABLE=YOUR_DYNAMODB_TABLE
```

Configure Function URL CORS according to your frontend deployment origin.

---

## 🎯 Our Vision

KhetKavach aims to make winter preparedness more accessible to farmers by bringing together:

- Practical agricultural decision support.
- Crop and livestock protection priorities.
- Resource-aware planning.
- Explainable recommendations.
- Accessible Hindi and English instructions.
- Reliable cloud-backed data persistence.

We believe agricultural technology should not simply provide more information.

**It should help farmers decide what matters most, especially when resources are limited.**

---

## 👨‍💻 Project

**KhetKavach — Winter Protection. Smarter Farm Decisions.**

Built with React, TypeScript, Node.js and AWS.

GitHub: https://github.com/divyansh805/KhetKavach

---

*Designed to support informed farm decisions — because every resource matters, and every farm deserves protection.*