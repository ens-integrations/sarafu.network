import { createPublicClient, fallback, http } from "viem";
import { celo, mainnet } from "wagmi/chains";

export const defaultReceiptOptions = {
  confirmations: 1,
  pollingInterval: 2_000,
  timeout: 60_000,
};
// Get projectId from https://cloud.reown.com
export const projectId = "26d03a81230d2bcd268e0434bec65f3a";

export const appName = "Sarafu.Network";

export const celoTransport = fallback([
  http("https://r4-celo.grassecon.org"),
  http(),
]);

export const publicClient = createPublicClient({
  chain: celo,
  transport: celoTransport,
});

// ENS resolution always starts on Ethereum mainnet
export const mainnetPublicClient = createPublicClient({
  chain: mainnet,
  transport: fallback([
    http("https://ethereum-rpc.publicnode.com"),
    http("https://cloudflare-eth.com"),
  ]),
});

// This CeloChain type will now also be based on our specific celo object
export type CeloChain = typeof celo;
