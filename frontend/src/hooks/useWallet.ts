import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { useAppKitAccount, useAppKitNetwork } from "@reown/appkit/react";

/**
 * Single source of truth for “who is connected”.
 * Reown AppKit (`<appkit-button />`) updates `useAppKitAccount`; raw `window.ethereum`
 * listeners are a fallback for injected wallets without AppKit state.
 */
export function useWallet() {
  const { address: appKitAddress, isConnected: appKitConnected } = useAppKitAccount({
    namespace: "eip155",
  });
  const { chainId: appKitChainId } = useAppKitNetwork();

  const [ethAddress, setEthAddress] = useState<string | null>(null);
  const [ethChainId, setEthChainId] = useState<number | null>(null);

  useEffect(() => {
    const sync = async () => {
      if (!window.ethereum) return;
      try {
        const provider = new ethers.BrowserProvider(window.ethereum as any);
        const accounts = await provider.listAccounts();
        if (accounts.length > 0) {
          setEthAddress(accounts[0].address);
          const network = await provider.getNetwork();
          setEthChainId(Number(network.chainId));
        } else {
          setEthAddress(null);
        }
      } catch {
        /* ignore */
      }
    };
    sync();

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        setEthAddress(null);
      } else {
        setEthAddress(accounts[0]);
      }
    };

    const handleChainChanged = (chainId: string) => {
      setEthChainId(parseInt(chainId, 16));
    };

    (window.ethereum as any)?.on("accountsChanged", handleAccountsChanged);
    (window.ethereum as any)?.on("chainChanged", handleChainChanged);
    return () => {
      (window.ethereum as any)?.removeListener("accountsChanged", handleAccountsChanged);
      (window.ethereum as any)?.removeListener("chainChanged", handleChainChanged);
    };
  }, []);

  const address = (appKitAddress ?? ethAddress) || null;
  const isConnected = appKitConnected || !!ethAddress;
  const chainId =
    appKitChainId !== undefined && appKitChainId !== null
      ? Number(appKitChainId)
      : ethChainId;

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : null;

  return { address, shortAddress, chainId, isConnected };
}
