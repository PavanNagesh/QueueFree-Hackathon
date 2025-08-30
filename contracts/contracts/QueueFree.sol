// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract QueueFree {
    struct TxRequest {
        address user;
        uint256 amount;
        bool completed;
        uint256 timestamp;
    }

    uint256 public nextTxId;
    mapping(uint256 => TxRequest) public transactions;

    event RequestCreated(uint256 indexed txId, address indexed user, uint256 amount);
    event RequestCompleted(uint256 indexed txId, address indexed user);

    /// @notice User creates a queue-free transaction request
    function createRequest(uint256 amount) external {
        require(amount > 0, "Amount must be > 0");

        uint256 txId = nextTxId++;
        transactions[txId] = TxRequest({
            user: msg.sender,
            amount: amount,
            completed: false,
            timestamp: block.timestamp
        });

        emit RequestCreated(txId, msg.sender, amount);
    }

    /// @notice Merchant or processor marks a request as completed
    function completeRequest(uint256 txId) external {
        TxRequest storage req = transactions[txId];
        require(req.user != address(0), "Invalid request");
        require(!req.completed, "Already completed");

        req.completed = true;
        emit RequestCompleted(txId, req.user);
    }

    /// @notice Get transaction details
    function getRequest(uint256 txId) external view returns (
        address user,
        uint256 amount,
        bool completed,
        uint256 timestamp
    ) {
        TxRequest memory req = transactions[txId];
        return (req.user, req.amount, req.completed, req.timestamp);
    }
}
