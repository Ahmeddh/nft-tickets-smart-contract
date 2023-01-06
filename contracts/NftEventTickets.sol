// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";

contract NftEventTickets is ERC1155, Ownable, Pausable, ERC1155Supply {
    // Set the mint price and supply for each ticket type
    struct TicketType {
        uint256 id;
        string name;
        uint256 price;
        uint256 supply;
    }
    // Define an enum for the different ticket types
    TicketType[] public ticketTypes;

    // Track minted NFTs for each tokenId
    mapping(uint256 => uint256) public minted;

    constructor(
        string[] memory ticketTypeNames,
        uint256[] memory mintPrices,
        uint256[] memory mintSupplies
    ) ERC1155("ipfs://QmVHSXPu24jQx2VVKHh5dD8734HwqS3HsGC48NEfpE4J1V/{id}") {
        for (uint256 i = 0; i < ticketTypeNames.length; i++) {
            ticketTypes.push(TicketType(i, ticketTypeNames[i], mintPrices[i], mintSupplies[i]));
        }
    }

    function mint(
        address account,
        uint256 ticketTypeId,
        uint256 amount,
        bytes memory data
    ) public payable onlyOwner {
        TicketType memory ticketType = ticketTypes[ticketTypeId];

        // Create a single element array for the ticketTypeId
        uint256[] memory ticketTypeIdArray = new uint256[](1);
        // Assign the ticketTypeId value to the first element of the array
        ticketTypeIdArray[0] = ticketTypeId;

        // Create a single element array for the amount
        uint256[] memory amountArray = new uint256[](1);
        // Assign the amount value to the first element of the array
        amountArray[0] = amount;

        // Check that the amount to mint is not greater than the available supply
        uint256 availableSupply = ticketType.supply - minted[ticketType.id];
        // Check that the mint price and supply for the specified ticket type are valid
        require(ticketType.price * amount == msg.value, "Invalid mint price");
        require(amount <= availableSupply, "Amount to mint is greater than available supply");

        // Pass the ticketTypeId and amount as single element arrays
        _beforeTokenTransfer(
            msg.sender,
            address(this),
            account,
            ticketTypeIdArray,
            amountArray,
            data
        );
        _mint(account, ticketType.id, amount, data);

        // Update the total number of copies minted for the tokenId
        minted[ticketType.id] += amount;
    }

    function mintBatch(
        address to,
        uint256[] memory ticketTypeIds,
        uint256[] memory amounts,
        bytes memory data
    ) public payable onlyOwner {
        _beforeTokenTransfer(msg.sender, address(this), to, ticketTypeIds, amounts, data);

        // Check that the mint price and supply for each specified ticket type are valid
        for (uint256 i = 0; i < ticketTypeIds.length; i++) {
            TicketType memory ticketType = ticketTypes[ticketTypeIds[i]];
            require(ticketType.price * amounts[i] == msg.value, "Invalid mint price");

            // Check that the amount to mint is not greater than the available supply
            uint256 availableSupply = ticketType.supply - minted[ticketType.id];
            require(
                amounts[i] <= availableSupply,
                "Amount to mint is greater than available supply"
            );
            require(ticketType.supply > 0, "Invalid mint supply");
        }

        // Convert the ticket type IDs to token IDs
        uint256[] memory tokenIds = new uint256[](ticketTypeIds.length);
        for (uint256 i = 0; i < ticketTypeIds.length; i++) {
            tokenIds[i] = ticketTypes[ticketTypeIds[i]].id;
        }

        _mintBatch(to, tokenIds, amounts, data);

        // Update the total number of copies minted for each token ID
        for (uint256 i = 0; i < ticketTypeIds.length; i++) {
            minted[ticketTypes[ticketTypeIds[i]].id] += amounts[i];
        }
    }

    function _beforeTokenTransfer(
        address operator,
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory amounts,
        bytes memory data
    ) internal override(ERC1155, ERC1155Supply) whenNotPaused {
        // Check that the mint price and supply for each specified ticket type are valid
        for (uint256 i = 0; i < ids.length; i++) {
            TicketType memory ticketType = ticketTypes[ids[i]];
            require(ticketType.price > 0, "Invalid mint price");
            require(ticketType.supply > 0, "Invalid mint supply");
        }

        super._beforeTokenTransfer(operator, from, to, ids, amounts, data);
    }

    // Add get functions to retrieve the supply and price of a specific ticket type
    function getSupply(uint256 ticketTypeId) public view returns (uint256) {
        return ticketTypes[ticketTypeId].supply;
    }

    function getPrice(uint256 ticketTypeId) public view returns (uint256) {
        return ticketTypes[ticketTypeId].price;
    }

    // A getter function to return the number of copies minted for a given tokenId
    function getMinted(uint256 tokenId) public view returns (uint256) {
        return minted[tokenId];
    }

    //getter function for the ticket name
    function getTicketName(uint256 ticketTypeId) public view returns (string memory) {
        return ticketTypes[ticketTypeId].name;
    }

    function getTicketType(uint256 ticketTypeId) public view returns (TicketType memory) {
        return ticketTypes[ticketTypeId];
    }
}
