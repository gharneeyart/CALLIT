import { createAppKit } from "@reown/appkit";
import { EthersAdapter } from "@reown/appkit-adapter-ethers";
import { REOWN_PROJECT_ID, HASHKEY_TESTNET } from "./constants";

const ethersAdapter = new EthersAdapter();

export const appKit = createAppKit({
  adapters: [ethersAdapter],
  projectId: REOWN_PROJECT_ID,
  networks: [HASHKEY_TESTNET as any],
  defaultNetwork: HASHKEY_TESTNET as any,
  metadata: {
    name: "CallIt",
    description: "On-chain prediction coordination on HashKey Chain",
    url: "https://callit.xyz",
    icons: ["https://callit.xyz/icon.png"],
  },
  features: {
    analytics: false,
    email: false,
    socials: false,
  },
  themeMode: "dark",
  themeVariables: {
    "--w3m-accent": "#b5a27d",
    "--w3m-background-color": "#09090b",
    "--w3m-font-family": '"DM Sans", system-ui, sans-serif',
    "--w3m-border-radius-master": "12px",
  } as Record<string, string>,
});

export { ethersAdapter };
