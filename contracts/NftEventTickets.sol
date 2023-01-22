// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

error NftEventTickets__InvalidConstructorArguments();
error NftEventTickets__InvalidMintArguments(uint256 tokenIdsLength, uint256 amountsLength);
error NftEventTickets__TokenIdDontExist();
error NftEventTickets__InvalidMintSupply(uint256 availableSupply, uint256 amount);
error NftEventTickets__ValueIsNotSufficient(uint256 totalCost, uint256 amountSent);
error NftEventTickets__WithdrawFailed();
error NftEventTickets__ContractHasNoBalance();

contract NftEventTickets is ERC1155Supply, Ownable, Pausable {
    // Events
    event EventCreated(
        uint256[] indexed _prices,
        uint256[] indexed _supplies,
        string _tokenURI,
        uint256 tokenIdCount
    );

    // Mapping for token prices
    mapping(uint256 => uint256) public prices;

    // Mapping for totalSupply tokens
    mapping(uint256 => uint256) public supplies;
    uint256 public s_tokenIdCount;

    constructor(
        uint256[] memory _prices,
        uint256[] memory _supplies,
        string memory _tokenURI
    )
        // address _priceFeedAddress
        ERC1155(_tokenURI)
    {
        if (_prices.length != _supplies.length) {
            revert NftEventTickets__InvalidConstructorArguments();
        }
        // s_priceFeed = AggregatorV3Interface(_priceFeedAddress);
        for (uint256 i = 0; i < _prices.length; i++) {
            prices[i] = _prices[i];
            supplies[i] = _supplies[i];
            s_tokenIdCount++;
        }
        emit EventCreated(_prices, _supplies, _tokenURI, s_tokenIdCount);
    }

    function uri(uint256 _tokenid) public pure override returns (string memory) {
        return
            string(
                abi.encodePacked(
                    "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/",
                    Strings.toString(_tokenid),
                    ".json"
                )
            );
    }

    function _isValidSupply(uint256 tokenId, uint256 amount) internal view returns (bool) {
        return supplies[tokenId] >= amount;
    }

    function mint(uint256 tokenId, uint256 amount) public payable {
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
        if (ticketTypeIds.length != amounts.length) {
            revert NftEventTickets__InvalidMintArguments(ticketTypeIds.length, amounts.length);
        }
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
    ) internal virtual override {
        // Call the parent implementation of _beforeTokenTransfer
        super._beforeTokenTransfer(operator, from, to, ids, amounts, data);
        uint256 totalCost = 0;
        // Loop through the token ids and check that they are valid
        for (uint256 i = 0; i < ids.length; i++) {
            if (ids[i] < 0 && ids[i] > s_tokenIdCount) {
                revert NftEventTickets__TokenIdDontExist();
            }
            if (supplies[ids[i]] - totalSupply(ids[i]) < amounts[i]) {
                revert NftEventTickets__InvalidMintSupply(
                    supplies[ids[i]] - totalSupply(ids[i]),
                    amounts[i]
                );
            }

            totalCost += amounts[i] * prices[i];
            // Update the total supply of the token id
            supplies[ids[i]] += amounts[i];
        }
        if (msg.value != totalCost) {
            revert NftEventTickets__ValueIsNotSufficient(totalCost, msg.value);
        }
    }

    function withdraw() public payable onlyOwner {
        //revert if contract has no balance
        if (address(this).balance <= 0) {
            revert NftEventTickets__ContractHasNoBalance();
        }

        // Withdraw balance to owner
        (bool success, ) = payable(msg.sender).call{value: address(this).balance}("");

        // Revert in case of error
        if (!success) {
            revert NftEventTickets__WithdrawFailed();
        }
    }

    function getPrice(uint256 tokenId) public view returns (uint256) {
        return prices[tokenId];
    }

    // A getter function to return the number of copies that can be minted for a given tokenId
    function getTotalSupply(uint256 tokenId) public view returns (uint256) {
        return supplies[tokenId];
    }

    function getTokenIdCount() public view returns (uint256) {
        return s_tokenIdCount;
    }
}
