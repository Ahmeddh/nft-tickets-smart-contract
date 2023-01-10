// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";

contract NftEventTickets is ERC1155Supply, Ownable {
    // Mapping for token URIs
    mapping(uint256 => string) public _uris;
    // Mapping for token prices
    mapping(uint256 => uint256) public prices;
    // Mapping for totalSupply tokens
    mapping(uint256 => uint256) public supplies;

    constructor(
        uint256[] memory _prices,
        uint256[] memory _supplies,
        string[] memory _tokenURIs
    ) ERC1155("") {
        require(
            _prices.length == _supplies.length && _supplies.length == _tokenURIs.length,
            "Invalid constructor pramaters"
        );
        for (uint256 i = 0; i < _prices.length; i++) {
            prices[i] = _prices[i];
            supplies[i] = _supplies[i];
            setTokenUri(i, _tokenURIs[i]);
        }
    }

    function uri(uint256 tokenId) public view override returns (string memory) {
        return (_uris[tokenId]);
    }

    function setTokenUri(uint256 tokenId, string memory tokenUri) internal {
        _uris[tokenId] = tokenUri;
    }

    function _isValidSupply(uint256 tokenId, uint256 amount) internal view returns (bool) {
        return supplies[tokenId] >= amount;
    }

    function mint(uint256 tokenId, uint256 amount) public {
        // Create a single element array for the tokenId
        uint256[] memory tokenIdArray = new uint256[](1);
        // Assign the tokenId value to the first element of the array
        tokenIdArray[0] = tokenId;

        // Create a single element array for the amount
        uint256[] memory amountArray = new uint256[](1);
        // Assign the amount value to the first element of the array
        amountArray[0] = amount;
        _beforeTokenTransfer(
            msg.sender,
            address(this),
            msg.sender,
            tokenIdArray,
            amountArray,
            "0x00"
        );
        _mint(msg.sender, tokenId, amount, "0x00");
    }

    function mintBatch(uint256[] memory ticketTypeIds, uint256[] memory amounts) public payable {
        _beforeTokenTransfer(msg.sender, address(this), msg.sender, ticketTypeIds, amounts, "0x00");

        _mintBatch(msg.sender, ticketTypeIds, amounts, "0x00");
    }

    function _beforeTokenTransfer(
        address operator,
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory amounts,
        bytes memory data
    ) internal virtual override(ERC1155Supply) {
        // Call the parent implementation of _beforeTokenTransfer
        super._beforeTokenTransfer(operator, from, to, ids, amounts, data);
        uint256 totalCost = 0;
        // Loop through the token ids and check that they are valid
        for (uint256 i = 0; i < ids.length; i++) {
            require(supplies[ids[i]] - totalSupply(ids[i]) >= amounts[i], "Invalid supply");
            totalCost += amounts[i] * prices[i];
            // Update the total supply of the token id
            supplies[ids[i]] += amounts[i];
        }
        require(msg.value == totalCost, "Invalid total value sent");
    }

    function getPrice(uint256 tokenId) public view returns (uint256) {
        return prices[tokenId];
    }

    // A getter function to return the number of copies minted for a given tokenId
    function getMinted(uint256 tokenId) public view returns (uint256) {
        return totalSupply(tokenId);
    }
}
