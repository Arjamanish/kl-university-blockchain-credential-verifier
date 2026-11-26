// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title AcademicCredential
 * @author Capstone Engineering Team
 * @notice On-Chain Academic Credential Verification System (O1 - O5)
 * @dev Implements tamper-evident issuance, instant dual-factor verification, and immutable revocation.
 */
contract AcademicCredential {
    address public owner;

    enum CredentialStatus {
        ACTIVE,
        REVOKED
    }

    struct Credential {
        string id;
        string studentId;
        string studentName;
        string degree;
        string major;
        string institution;
        string cgpa;
        string issueDate;
        string certificateHash; // SHA-256 hash (64-character hex)
        string ipfsCid;         // IPFS Content Identifier via Pinata
        address issuer;
        uint256 blockTimestamp;
        CredentialStatus status;
        string revocationReason;
        uint256 revokedTimestamp;
    }

    // Storage
    mapping(string => Credential) private credentials;
    mapping(string => string) private hashToId;
    mapping(address => bool) public isRegistrar;
    string[] private credentialIds;

    // Events
    event CredentialIssued(
        string indexed id,
        string indexed certificateHash,
        string studentId,
        address indexed issuer,
        uint256 timestamp
    );

    event CredentialRevoked(
        string indexed id,
        string reason,
        address indexed revokedBy,
        uint256 timestamp
    );

    event RegistrarUpdated(address indexed registrar, bool isAuthorized);

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Caller is not the contract owner");
        _;
    }

    modifier onlyRegistrar() {
        require(isRegistrar[msg.sender] || msg.sender == owner, "Caller is not an authorized registrar");
        _;
    }

    constructor() {
        owner = msg.sender;
        isRegistrar[msg.sender] = true;
        emit RegistrarUpdated(msg.sender, true);
    }

    /**
     * @notice Authorize or revoke registrar permissions
     */
    function setRegistrar(address registrar, bool authorized) external onlyOwner {
        require(registrar != address(0), "Invalid registrar address");
        isRegistrar[registrar] = authorized;
        emit RegistrarUpdated(registrar, authorized);
    }

    /**
     * @notice Issue a new academic credential (O1 / O4)
     */
    function issueCredential(
        string calldata id,
        string calldata studentId,
        string calldata studentName,
        string calldata degree,
        string calldata major,
        string calldata institution,
        string calldata cgpa,
        string calldata issueDate,
        string calldata certificateHash,
        string calldata ipfsCid
    ) external onlyRegistrar {
        require(bytes(id).length > 0, "Credential ID required");
        require(bytes(certificateHash).length == 64, "Invalid SHA-256 hash length (must be 64 hex characters)");
        require(bytes(credentials[id].id).length == 0, "Credential ID already exists on-chain");
        require(bytes(hashToId[certificateHash]).length == 0, "Certificate hash already anchored");

        Credential memory newCred = Credential({
            id: id,
            studentId: studentId,
            studentName: studentName,
            degree: degree,
            major: major,
            institution: institution,
            cgpa: cgpa,
            issueDate: issueDate,
            certificateHash: certificateHash,
            ipfsCid: ipfsCid,
            issuer: msg.sender,
            blockTimestamp: block.timestamp,
            status: CredentialStatus.ACTIVE,
            revocationReason: "",
            revokedTimestamp: 0
        });

        credentials[id] = newCred;
        hashToId[certificateHash] = id;
        credentialIds.push(id);

        emit CredentialIssued(id, certificateHash, studentId, msg.sender, block.timestamp);
    }

    /**
     * @notice Revoke an academic credential (O4)
     * @param id The credential ID to revoke
     * @param reason Cryptographic audit rationale
     */
    function revokeCredential(string calldata id, string calldata reason) external onlyRegistrar {
        require(bytes(credentials[id].id).length > 0, "Credential does not exist");
        require(credentials[id].status == CredentialStatus.ACTIVE, "Credential is already revoked");
        require(bytes(reason).length > 0, "Revocation rationale required");

        credentials[id].status = CredentialStatus.REVOKED;
        credentials[id].revocationReason = reason;
        credentials[id].revokedTimestamp = block.timestamp;

        emit CredentialRevoked(id, reason, msg.sender, block.timestamp);
    }

    /**
     * @notice Verify credential authenticity and state (O3)
     */
    function verifyCredential(
        string calldata id,
        string calldata testHash
    )
        external
        view
        returns (
            bool exists,
            bool isRevoked,
            bool hashMatches,
            address issuer,
            uint256 issueTimestamp,
            string memory revocationReason
        )
    {
        Credential storage cred = credentials[id];
        if (bytes(cred.id).length == 0) {
            return (false, false, false, address(0), 0, "");
        }

        bool revoked = (cred.status == CredentialStatus.REVOKED);
        bool matches = false;

        if (bytes(testHash).length > 0) {
            matches = (keccak256(bytes(testHash)) == keccak256(bytes(cred.certificateHash)));
        } else {
            matches = true;
        }

        return (
            true,
            revoked,
            matches,
            cred.issuer,
            cred.blockTimestamp,
            cred.revocationReason
        );
    }

    /**
     * @notice Fetch full credential details by ID
     */
    function getCredentialById(string calldata id) external view returns (Credential memory) {
        require(bytes(credentials[id].id).length > 0, "Credential not found");
        return credentials[id];
    }

    /**
     * @notice Fetch credential by SHA-256 certificate hash
     */
    function getCredentialByHash(string calldata certificateHash) external view returns (Credential memory) {
        string memory id = hashToId[certificateHash];
        require(bytes(id).length > 0, "No credential found for this hash");
        return credentials[id];
    }

    /**
     * @notice Total number of credentials anchored
     */
    function getTotalCredentials() external view returns (uint256) {
        return credentialIds.length;
    }

    /**
     * @notice Retrieve all credential IDs (for registry indexing)
     */
    function getAllCredentialIds() external view returns (string[] memory) {
        return credentialIds;
    }
}
