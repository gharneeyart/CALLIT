// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/CallItCore.sol";

/// @notice Deploy CallItCore to HashKey Chain Testnet (or any EVM chain via --rpc-url).
///
/// Signing:
/// - Raw key: set `PRIVATE_KEY` in env, then `forge script ...` (no `--account`).
/// - Keystore: omit `PRIVATE_KEY`, set `DEPLOYER_ADDRESS` to the account address, run with `--account <name>`
///   (see `cast wallet import` / `~/.foundry/keystores/`).
contract DeployScript is Script {
    function run() external {
        uint256 bondAmount = 0.01 ether;
        uint256 minStake = 0.001 ether;

        uint256 pk = vm.envOr("PRIVATE_KEY", uint256(0));
        address deployer;

        if (pk != 0) {
            deployer = vm.addr(pk);
            vm.startBroadcast(pk);
        } else {
            // Keystore / unlocked: must match `forge script --sender` (Makefile passes DEPLOYER_ADDRESS).
            deployer = vm.envOr("DEPLOYER_ADDRESS", address(0));
            require(deployer != address(0), "Set DEPLOYER_ADDRESS to your --sender address (or set PRIVATE_KEY)");
            vm.startBroadcast();
        }

        CallItCore core = new CallItCore(deployer, bondAmount, minStake);

        console2.log("CallItCore:", address(core));
        console2.log("Owner (admin):", deployer);
        console2.log("Bond (wei):", bondAmount);
        console2.log("Min stake (wei):", minStake);

        vm.stopBroadcast();
    }
}
