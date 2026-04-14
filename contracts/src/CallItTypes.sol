// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title CallItTypes
 * @notice Shared enums and structs for CallItCore.
 */
library CallItTypes {
    enum Side {
        YES,
        NO
    }

    enum QuestionType {
        BLOCK_TX_COUNT,
        WALLET_ACTIVE,
        POOL_SIZE,
        BLOCK_NUMBER_PARITY
    }

    enum PredictionState {
        OPEN,
        CLOSED,
        RESOLVED,
        CANCELLED
    }

    struct Prediction {
        uint256 id;
        address creator;
        string question;
        QuestionType questionType;
        bytes32 questionParam;
        uint256 deadline;
        uint256 yesPool;
        uint256 noPool;
        PredictionState state;
        Side outcome;
        uint256 bondAmount;
        uint256 createdAt;
    }
}
