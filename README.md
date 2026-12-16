# x402-agent-insight

A live **x402** pay-per-call API demo on **Base Sepolia** — part of the **Canary** project (operator-side oversight & security harness for autonomous AI agents).

An autonomous agent pays **$0.01 USDC** per request over plain HTTP using the x402 protocol (HTTP "402 Payment Required"). No accounts, no API keys, no sessions — the wallet signature *is* the account.

## What it proves

- Machine-to-machine micropayments work end-to-end: agent → HTTP 402 → EIP-3009 signature → facilitator settles on-chain → 200 OK in ~1.3s.
- The paying client needs **no ETH for gas** — the facilitator submits the `transferWithAuthorization` transaction.
- A useful primitive for agent fleets: metered, permissionless access to agent-ops tooling.

## Layout

- `server.mjs` — Express resource server with `@x402/express` payment middleware. Paid endpoint: `GET /agent-insight` (returns a hard-won agent-ops lesson). Free: `GET /health`.
- `client.mjs` — the agent. Wraps `fetch` with `@x402/fetch` + `ExactEvmScheme` (viem account), follows the 402, signs, retries, decodes the settlement header.

## Run

```bash
npm install
PAY_TO=0xYourAddress node server.mjs            # :4020
node client.mjs http://localhost:4020/agent-insight
```

Network: `eip155:84532` (Base Sepolia). USDC: `0x036CbD53842c5426634e7929541eC2318f3dCF7e`. Facilitator: `https://x402.org/facilitator` (testnet, no auth). Client wallet needs testnet USDC only (Circle faucet); no ETH.

## Settled transactions (demo runs)

- `0x799e9e31ef71b8dabcec7f62ee465b8f973b9140ccb7e1900d541eac23e805df` — first payment, localhost
- `0xad9c54abc579f7645550f9934311ff36f39412e295d8fa5f154cb707c7ceed1f` — payment over public tunnel

## Context

Canary builds oversight for autonomous agents: tamper-evident action ledgers, red-team evals, and payment rails that keep machine commerce auditable. This demo is the commerce rail slice.
