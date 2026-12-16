#!/bin/bash
# Retry x402 settlement until facilitator gas recovers (max ~40 min)
cd /root/x402-demo
for i in $(seq 1 12); do
  out=$(node client.mjs 2>&1)
  tx=$(echo "$out" | grep -oE '"transaction": "0x[0-9a-f]+"' | head -1)
  if [ -n "$tx" ]; then
    echo "SUCCESS $tx"
    echo "$out" > run_bc_success.log
    exit 0
  fi
  echo "attempt $i failed: $(echo "$out" | grep -oE '"errorReason": "[^"]*"' | head -1)"
  sleep 180
done
echo "ALL FAILED"
exit 1
