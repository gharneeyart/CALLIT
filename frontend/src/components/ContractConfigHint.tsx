interface ContractConfigHintProps {
  error: string | null;
}

export function ContractConfigHint({ error }: ContractConfigHintProps) {
  if (!error) return null;
  const isMissingContract =
    error.includes("not configured") ||
    error.includes("VITE_CONTRACT_ADDRESS") ||
    error.includes("deployment.json");

  if (!isMissingContract) {
    return (
      <p className="text-zinc-500 text-xs leading-relaxed max-w-sm mx-auto">
        Use HashKey Chain Testnet (chain 133) in your wallet.
      </p>
    );
  }

  return (
    <div className="text-left max-w-md mx-auto space-y-4 text-[12px] text-zinc-500 leading-relaxed">
      <ol className="list-decimal list-outside pl-4 space-y-2.5 marker:text-zinc-600">
        <li>
          From <span className="ui-inline-code">contracts/</span>:{" "}
          <span className="ui-inline-code block sm:inline mt-1 sm:mt-0 sm:ml-1 break-all">
            {"make deps && make deploy-hashkey"}
          </span>{" "}
          (Foundry)
        </li>
        <li>
          Copy the deployed address into{" "}
          <span className="ui-inline-code">frontend/.env</span> as{" "}
          <span className="ui-inline-code">VITE_CONTRACT_ADDRESS=0x…</span>{" "}
          (or <span className="ui-inline-code">config/contract.ts</span>)
        </li>
        <li>Restart <span className="ui-inline-code">npm run dev</span></li>
      </ol>
    </div>
  );
}
