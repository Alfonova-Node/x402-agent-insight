import { wrapFetchWithPaymentFromConfig, decodePaymentResponseHeader } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm";
import { privateKeyToAccount } from "viem/accounts";
import { createPublicClient, createWalletClient, http } from "viem";
import { baseSepolia } from "viem/chains";
import fs from "fs";

// load burner wallet #44 key
const pool = JSON.parse(fs.readFileSync("/root/.secrets/burner_pool.json", "utf8"));
const W44 = pool["44"];
if (!W44 || !W44.key) { console.error("wallet #44 not found"); process.exit(1); }
if ((W44.address || "").toLowerCase() !== "0x557659e12f8c4f7a875039a6ee174940900bf1bb") {
  console.error("address mismatch, got:", W44.address); process.exit(1);
}
const PK = "0x" + W44.key;

const account = privateKeyToAccount(PK);
console.log("[client] wallet:", account.address);

const walletClient = createWalletClient({ account, chain: baseSepolia, transport: http("https://sepolia.base.org") });

const fetchWithPayment = wrapFetchWithPaymentFromConfig(fetch, {
  schemes: [
    {
      network: "eip155:84532",
      client: new ExactEvmScheme(account),
    },
  ],
});

const url = process.argv[2] || "http://localhost:4020/agent-insight";
console.log("[client] requesting:", url);

const t0 = Date.now();
const res = await fetchWithPayment(url, { method: "GET" });
console.log("[client] status:", res.status, `(${Date.now() - t0}ms)`);

const body = await res.json();
console.log(JSON.stringify(body, null, 2));

const pr = res.headers.get("payment-response");
if (pr) {
  const decoded = decodePaymentResponseHeader(pr);
  console.log("[client] settlement:", JSON.stringify(decoded, null, 2));
}
