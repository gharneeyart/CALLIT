// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/CallItCore.sol";
import "../src/CallItTypes.sol";

contract CallItCoreTest is Test {
    CallItCore internal core;
    address internal owner = address(0xA11CE);

    uint256 internal constant BOND = 0.01 ether;
    uint256 internal constant MIN_STAKE = 0.001 ether;

    function setUp() public {
        vm.deal(owner, 100 ether);
        vm.prank(owner);
        core = new CallItCore(owner, BOND, MIN_STAKE);
    }

    function test_deploy_sets_bond_and_min_stake() public view {
        assertEq(core.bondAmount(), BOND);
        assertEq(core.minStake(), MIN_STAKE);
    }

    function test_create_prediction() public {
        uint256 dl = block.timestamp + 1 hours;
        vm.prank(owner);
        core.createPrediction{value: BOND}("Test?", CallItTypes.QuestionType.BLOCK_NUMBER_PARITY, bytes32(0), dl);

        CallItTypes.Prediction memory p = core.getPrediction(0);
        assertEq(p.creator, owner);
        assertEq(uint256(p.state), uint256(CallItTypes.PredictionState.OPEN));
    }

    function test_revert_insufficient_bond() public {
        uint256 dl = block.timestamp + 1 hours;
        vm.prank(owner);
        vm.expectRevert(abi.encodeWithSelector(CallItCore.InsufficientBond.selector, BOND, BOND - 1));
        core.createPrediction{value: BOND - 1}(
            "x", CallItTypes.QuestionType.BLOCK_NUMBER_PARITY, bytes32(0), dl
        );
    }
}
