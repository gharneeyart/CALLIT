/**
 * CallItCore — on-chain integration (HashKey Chain Testnet).
 * @see contracts/src/CallItCore.sol
 */

export const CALLIT_CORE_CONTRACT_NAME = "CallItCore" as const;

/** Canonical default when VITE_CONTRACT_ADDRESS and deployment.json are unset. */
export const CALLIT_CORE_DEFAULT_ADDRESS =
  "0x6012107F6872c111B9Ff7Ccdc92b5d8e0ECf9E35" as const;

/**
 * Human-readable ABI for ethers.js `Contract` / Interface.
 * Matches verified CallItCore on Blockscout (enums as uint8 on the wire).
 */
export const CALLIT_CORE_ABI = [
  "constructor(address owner, uint256 _bondAmount, uint256 _minStake)",

  "function bondAmount() view returns (uint256)",
  "function minStake() view returns (uint256)",
  "function nextPredictionId() view returns (uint256)",
  "function getPredictionCount() view returns (uint256)",
  "function paused() view returns (bool)",

  "function getPrediction(uint256 id) view returns (tuple(uint256 id, address creator, string question, uint8 questionType, bytes32 questionParam, uint256 deadline, uint256 yesPool, uint256 noPool, uint8 state, uint8 outcome, uint256 bondAmount, uint256 createdAt))",
  "function predictions(uint256) view returns (uint256 id, address creator, string question, uint8 questionType, bytes32 questionParam, uint256 deadline, uint256 yesPool, uint256 noPool, uint8 state, uint8 outcome, uint256 bondAmount, uint256 createdAt)",
  "function estimatePayout(uint256 id, address user) view returns (uint256)",
  "function getUserStake(uint256 id, address user) view returns (uint256 yesStake, uint256 noStake)",
  "function hasClaimed(uint256 id, address user) view returns (bool)",
  "function claimed(uint256, address) view returns (bool)",
  "function stakes(uint256, address, uint8) view returns (uint256)",
  "function snapshotBlockNumber(uint256) view returns (uint256)",

  "function DEFAULT_ADMIN_ROLE() view returns (bytes32)",
  "function PAUSER_ROLE() view returns (bytes32)",
  "function hasRole(bytes32 role, address account) view returns (bool)",
  "function getRoleAdmin(bytes32 role) view returns (bytes32)",
  "function grantRole(bytes32 role, address account)",
  "function revokeRole(bytes32 role, address account)",
  "function renounceRole(bytes32 role, address callerConfirmation)",
  "function supportsInterface(bytes4 interfaceId) view returns (bool)",

  "function createPrediction(string question, uint8 questionType, bytes32 questionParam, uint256 deadline) payable returns (uint256 id)",
  "function stake(uint256 id, uint8 side) payable",
  "function claimWinnings(uint256 id)",
  "function refundCancelled(uint256 id)",
  "function resolveNative(uint256 id)",

  "function setBondAmount(uint256 _bondAmount)",
  "function setMinStake(uint256 _minStake)",
  "function pause()",
  "function unpause()",

  "error AccessControlBadConfirmation()",
  "error AccessControlUnauthorizedAccount(address account, bytes32 neededRole)",
  "error AlreadyClaimed(uint256 id, address user)",
  "error DeadlineMustBeFuture()",
  "error DeadlineTooFar()",
  "error EnforcedPause()",
  "error ExpectedPause()",
  "error InsufficientBond(uint256 required, uint256 sent)",
  "error InsufficientStake(uint256 minimum, uint256 sent)",
  "error InvalidQuestionType()",
  "error NotAWinner(uint256 id, address user)",
  "error PredictionNotOpen(uint256 id, uint8 state)",
  "error PredictionNotResolvable(uint256 id)",
  "error ReentrancyGuardReentrantCall()",
  "error TransferFailed()",

  "event PredictionCreated(uint256 indexed id, address indexed creator, string question, uint8 questionType, bytes32 questionParam, uint256 deadline)",
  "event Staked(uint256 indexed id, address indexed staker, uint8 side, uint256 amount)",
  "event Resolved(uint256 indexed id, uint8 outcome)",
  "event Claimed(uint256 indexed id, address indexed winner, uint256 payout)",
  "event Cancelled(uint256 indexed id, string reason)",
  "event BondRefunded(uint256 indexed id, address indexed creator, uint256 amount)",
  "event BondAmountUpdated(uint256 newAmount)",
  "event MinStakeUpdated(uint256 newAmount)",
  "event Paused(address account)",
  "event Unpaused(address account)",
  "event RoleGranted(bytes32 indexed role, address indexed account, address indexed sender)",
  "event RoleRevoked(bytes32 indexed role, address indexed account, address indexed sender)",
  "event RoleAdminChanged(bytes32 indexed role, bytes32 indexed previousAdminRole, bytes32 indexed newAdminRole)",
] as const;

export type CallItCoreAbi = typeof CALLIT_CORE_ABI;
