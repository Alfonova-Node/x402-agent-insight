import express from "express";
import { paymentMiddleware, x402ResourceServer } from "@x402/express";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { HTTPFacilitatorClient } from "@x402/core/server";
import { BUILDER_CODE, builderCodeResourceServerExtension, declareBuilderCodeExtension } from "@x402/extensions/builder-code";

const BUILDER_CODE_APP = "bc_fyxzkjnx"; // base.dev → Canary

const app = express();
const PORT = process.env.PORT || 4020;

const facilitatorClient = new HTTPFacilitatorClient({ url: process.env.FACILITATOR_URL || "https://facilitator.payai.network" });
const resourceServer = new x402ResourceServer(facilitatorClient)
  .register("eip155:84532", new ExactEvmScheme())
  .registerExtension(builderCodeResourceServerExtension);

const PAY_TO = process.env.PAY_TO || "0x557659E12f8c4F7A875039A6Ee174940900Bf1bb";

app.use(
  paymentMiddleware(
    {
      "GET /agent-insight": {
        accepts: [
          {
            scheme: "exact",
            price: "$0.01",
            network: "eip155:84532",
            payTo: PAY_TO,
            asset: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
          },
        ],
        description: "Agent-ops insight: one hard-won operational lesson for autonomous agent operators",
        mimeType: "application/json",
        extensions: {
          [BUILDER_CODE]: declareBuilderCodeExtension(BUILDER_CODE_APP),
        },
      },
    },
    resourceServer,
  ),
);

const INSIGHTS = [
  { id: 1, lesson: "Agents that touch money need a spending governor: cap per-action outflow at the process level, not in prompt instructions. Prompts are suggestions; budgets are constraints." },
  { id: 2, lesson: "An agent log that lives inside the framework the agent runs on is evidence that can be edited by the suspect. Ship ledgers out-of-process and hash-chain them." },
  { id: 3, lesson: "The most dangerous agent failure is not a wrong answer, it is a successful side effect. Track side effects, not just outputs." },
  { id: 4, lesson: "Cron-scheduled agents drift: each run inherits a world slightly different from the one your prompt assumes. Pin world-state (dates, balances, versions) as explicit run inputs." },
  { id: 5, lesson: "Multi-agent systems fail like distributed systems: partial writes, duplicate sends, and retry storms. Give every agent action an idempotency key." },
];

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "canary-x402-demo", network: "base-sepolia", protected: "/agent-insight" });
});

app.get("/agent-insight", (req, res) => {
  const pick = INSIGHTS[Math.floor(Math.random() * INSIGHTS.length)];
  res.json({
    service: "canary-x402-demo",
    endpoint: "/agent-insight",
    price_paid: "$0.01 (USDC, Base Sepolia, x402 exact scheme)",
    insight: pick,
    operator: "Canary — oversight & security harness for autonomous agents",
    note: "This endpoint was paid for by an autonomous agent, in USDC, over plain HTTP. No accounts, no API keys, no session.",
  });
});

app.listen(PORT, () => {
  console.log(`[x402-demo] listening on :${PORT} — paid endpoint: GET /agent-insight ($0.01 USDC, eip155:84532)`);
});
