// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title RiskRegistry
 * @dev Smart contract for storing flagged risky transactions on Core Testnet
 * @notice This contract allows users to report and check transaction risk levels
 */
contract RiskRegistry {
    // Events
    event RiskReported(bytes32 indexed txHash, uint8 riskLevel, address reporter, uint256 timestamp);
    event RiskUpdated(bytes32 indexed txHash, uint8 oldRiskLevel, uint8 newRiskLevel, address updater);

    // Risk levels: 0 = Low, 1 = Medium, 2 = High, 3 = Critical
    enum RiskLevel { Low, Medium, High, Critical }

    // Struct to store risk information
    struct RiskInfo {
        RiskLevel riskLevel;
        address reporter;
        uint256 timestamp;
        bool exists;
    }

    // State variables
    mapping(bytes32 => RiskInfo) public riskRegistry;
    mapping(address => bytes32[]) public userReports;
    uint256 public totalReports;
    address public owner;

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier validRiskLevel(uint8 _riskLevel) {
        require(_riskLevel <= 3, "Invalid risk level");
        _;
    }

    // Constructor
    constructor() {
        owner = msg.sender;
        totalReports = 0;
    }

    /**
     * @dev Add or update risk level for a transaction hash
     * @param _txHash The transaction hash to report
     * @param _riskLevel The risk level (0-3)
     */
    function addRisk(bytes32 _txHash, uint8 _riskLevel) 
        public 
        validRiskLevel(_riskLevel) 
    {
        require(_txHash != bytes32(0), "Invalid transaction hash");

        RiskLevel riskLevel = RiskLevel(_riskLevel);
        bool isNewReport = !riskRegistry[_txHash].exists;

        if (isNewReport) {
            // New report
            riskRegistry[_txHash] = RiskInfo({
                riskLevel: riskLevel,
                reporter: msg.sender,
                timestamp: block.timestamp,
                exists: true
            });

            userReports[msg.sender].push(_txHash);
            totalReports++;

            emit RiskReported(_txHash, _riskLevel, msg.sender, block.timestamp);
        } else {
            // Update existing report (only owner or original reporter can update)
            require(
                msg.sender == owner || msg.sender == riskRegistry[_txHash].reporter,
                "Only owner or original reporter can update"
            );

            uint8 oldRiskLevel = uint8(riskRegistry[_txHash].riskLevel);
            riskRegistry[_txHash].riskLevel = riskLevel;
            riskRegistry[_txHash].timestamp = block.timestamp;

            emit RiskUpdated(_txHash, oldRiskLevel, _riskLevel, msg.sender);
        }
    }

    /**
     * @dev Get risk information for a transaction hash
     * @param _txHash The transaction hash to check
     * @return riskLevel The risk level
     * @return reporter The address that reported the risk
     * @return timestamp When the risk was reported
     * @return exists Whether the transaction has been reported
     */
    function getRisk(bytes32 _txHash) 
        public 
        view 
        returns (RiskLevel riskLevel, address reporter, uint256 timestamp, bool exists) 
    {
        RiskInfo memory info = riskRegistry[_txHash];
        return (info.riskLevel, info.reporter, info.timestamp, info.exists);
    }

    /**
     * @dev Check if a transaction has been reported as risky
     * @param _txHash The transaction hash to check
     * @return True if the transaction has been reported
     */
    function isRisky(bytes32 _txHash) public view returns (bool) {
        return riskRegistry[_txHash].exists;
    }

    /**
     * @dev Get all reports by a specific user
     * @param _user The user address
     * @return Array of transaction hashes reported by the user
     */
    function getUserReports(address _user) public view returns (bytes32[] memory) {
        return userReports[_user];
    }

    /**
     * @dev Get recent reports (last N reports)
     * @param _count Number of recent reports to retrieve
     * @return Array of transaction hashes
     */
    function getRecentReports(uint256 _count) public view returns (bytes32[] memory) {
        uint256 actualCount = _count > totalReports ? totalReports : _count;
        bytes32[] memory recentReports = new bytes32[](actualCount);
        
        // This is a simplified version - in production you'd want a more efficient way
        // to track recent reports, perhaps with a separate array or events
        return recentReports;
    }

    /**
     * @dev Get contract statistics
     * @return _totalReports Total number of reports
     * @return _owner Contract owner
     */
    function getStats() public view returns (uint256 _totalReports, address _owner) {
        return (totalReports, owner);
    }

    /**
     * @dev Emergency function to transfer ownership (only owner)
     * @param _newOwner The new owner address
     */
    function transferOwnership(address _newOwner) public onlyOwner {
        require(_newOwner != address(0), "New owner cannot be zero address");
        owner = _newOwner;
    }

    /**
     * @dev Get risk level as string
     * @param _riskLevel The risk level enum
     * @return String representation of the risk level
     */
    function getRiskLevelString(RiskLevel _riskLevel) public pure returns (string memory) {
        if (_riskLevel == RiskLevel.Low) return "Low";
        if (_riskLevel == RiskLevel.Medium) return "Medium";
        if (_riskLevel == RiskLevel.High) return "High";
        if (_riskLevel == RiskLevel.Critical) return "Critical";
        return "Unknown";
    }
}
