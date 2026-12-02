# Serverless Real-Time Chat Application

A lightweight real-time chat application with a static web client and a serverless AWS backend. The frontend is built with HTML, CSS, and vanilla JavaScript; API Gateway WebSockets connect it to AWS Lambda, while DynamoDB stores chat data.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?logo=vercel)](https://serverless-chat-application-tawny.vercel.app/)

**Live demo:** [serverless-chat-application-tawny.vercel.app](https://serverless-chat-application-tawny.vercel.app/)

## Overview

This repository contains the browser-based chat interface and the Lambda handlers used by the WebSocket backend. Vercel hosts the static frontend. AWS API Gateway, Lambda, and DynamoDB provide the real-time messaging and persistence components.

## Features

- Real-time communication over an API Gateway WebSocket API
- Separate Lambda handlers for connection, disconnection, and message actions
- DynamoDB-backed message handling
- Responsive chat interface with sent and received message styles
- Message timestamps and keyboard support (press Enter to send)
- Static frontend with no JavaScript framework or frontend package dependencies

## Architecture

~~~mermaid
flowchart LR
    U[Browser] <-->|WebSocket| G[Amazon API Gateway]
    G --> C[AWS Lambda: Connect]
    G --> D[AWS Lambda: Disconnect]
    G --> M[AWS Lambda: Send Message]
    M <--> DB[(Amazon DynamoDB)]
    V[Vercel static hosting] --> U
~~~

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML, CSS, JavaScript |
| Real-time API | Amazon API Gateway WebSocket API |
| Compute | AWS Lambda (Python) |
| Persistence | Amazon DynamoDB |
| Frontend hosting | Vercel |

## Repository Structure

~~~text
ServerlessChatApplication/
├── Frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── lambda/
│   ├── ConnectFunction.py
│   ├── DisconnectFunction.py
│   └── SendMessageFunction.py
├── Project Screenshots/
└── README.md
~~~

## Run the Frontend Locally

The frontend is static and has no build step. From the repository root, run a local web server:

~~~bash
cd Frontend
python -m http.server 8000
~~~

Then open [http://localhost:8000](http://localhost:8000).

## Configure the WebSocket Backend

Before using live messaging, configure the client with the deployed API Gateway WebSocket endpoint. In **Frontend/app.js**, replace the sample URL with your endpoint, including its deployed stage:

~~~javascript
const socket = new WebSocket(
  "wss://<api-id>.execute-api.<region>.amazonaws.com/<stage>"
);
~~~

The backend must have the corresponding WebSocket routes and Lambda integrations configured. Deploy the Lambda handlers in **lambda/**, grant them the AWS permissions they need, and configure the DynamoDB resources expected by the handlers. The frontend can render without a working endpoint, but messages will not be delivered or persisted until the AWS backend is configured.

## Deploy the Frontend to Vercel

1. Import this GitHub repository into Vercel.
2. Set **Root Directory** to **Frontend**.
3. Select **Other** as the framework preset. No build or install command is required for this static site.
4. Deploy the project.

Vercel serves the frontend only. The WebSocket API, Lambda functions, and DynamoDB remain AWS resources and must be deployed and configured separately.

## Notes

- The public demo is hosted at [serverless-chat-application-tawny.vercel.app](https://serverless-chat-application-tawny.vercel.app/).
- Do not put AWS credentials or other secrets in frontend files. Browser code is public; use AWS IAM roles and API-side authorization for backend access.
- The sample WebSocket URL in **Frontend/app.js** is a placeholder and must be replaced with a real endpoint for live chat functionality.
