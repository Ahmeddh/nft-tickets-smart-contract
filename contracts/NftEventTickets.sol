// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";

contract NftEventTickets is ERC1155, Ownable, Pausable, ERC1155Supply {
    // Define an enum for the different ticket types
    enum TicketTypes {
        STANDARD,
        VIP,
        VVIP
    }

    // Set the mint price and supply for each ticket type
    mapping(TicketTypes => uint256) public mintPrice;
    mapping(TicketTypes => uint256) public mintSupply;

    // Track minted NFTs for each tokenId
    mapping(uint256 => uint256) public minted;

    constructor() ERC1155("ipfs://QmVHSXPu24jQx2VVKHh5dD8734HwqS3HsGC48NEfpE4J1V/{id}") {
        // Set mint price and supply for standard ticket
        mintPrice[TicketTypes.STANDARD] = 0.01 ether;
        mintSupply[TicketTypes.STANDARD] = 800;

        // Set mint price and supply for VIP ticket
        mintPrice[TicketTypes.VIP] = 0.05 ether;
        mintSupply[TicketTypes.VIP] = 200;

        // Set mint price and supply for VVIP ticket
        mintPrice[TicketTypes.VVIP] = 0.1 ether;
        mintSupply[TicketTypes.VVIP] = 50;
    }

    function mint(
        address account,
        uint8 ticketType,
        uint256 amount,
        bytes memory data
    ) public payable onlyOwner {
        // Check that the ticket type is valid
        require(
            ticketType >= uint8(TicketTypes.STANDARD) && ticketType <= uint8(TicketTypes.VVIP),
            "Invalid ticket type"
        );

        //get available supply
        uint256 tokenId = uint256(ticketType);

        // Check that the amount to mint is not greater than the available supply
        uint256 availableSupply = mintSupply[TicketTypes(ticketType)] - minted[tokenId];
        // Check that the mint price and supply for the specified ticket type are valid
        require(mintPrice[TicketTypes(ticketType)] * amount == msg.value, "Invalid mint price");

        require(amount <= availableSupply, "Amount to mint is greater than available supply");

        _mint(account, tokenId, amount, data);

        // Update the total number of copies minted for the tokenId
        minted[tokenId] += amount;
    }

    function mintBatch(
        address to,
        uint8[] memory ticketTypes,
        uint256[] memory amounts,
        bytes memory data
    ) public payable onlyOwner {
        // Check that the mint price and supply for each specified ticket type are valid
        for (uint256 i = 0; i < ticketTypes.length; i++) {
            require(
                mintPrice[TicketTypes(ticketTypes[i])] * amounts[i] == msg.value,
                "Invalid mint price"
            );

            //get available supply
            uint256 tokenId = uint256(ticketTypes[i]);

            // Check that the amount to mint is not greater than the available supply
            uint256 availableSupply = mintSupply[TicketTypes(ticketTypes[i])] - minted[tokenId];

            require(
                amounts[i] <= availableSupply,
                "Amount to mint is greater than available supply"
            );
            require(mintSupply[TicketTypes(ticketTypes[i])] > 0, "Invalid mint supply");
        }

        // Convert the ticket types to tokenIds
        uint256[] memory tokenIds = new uint256[](ticketTypes.length);
        for (uint256 i = 0; i < ticketTypes.length; i++) {
            tokenIds[i] = uint256(ticketTypes[i]);
        }

        _mintBatch(to, tokenIds, amounts, data);
    }

    function _beforeTokenTransfer(
        address operator,
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory amounts,
        bytes memory data
    ) internal override(ERC1155, ERC1155Supply) whenNotPaused {
        // Check that the mint price and supply for each specified tokenId are valid
        for (uint256 i = 0; i < ids.length; i++) {
            require(mintPrice[TicketTypes(ids[i])] > 0, "Invalid mint price");
            require(mintSupply[TicketTypes(ids[i])] > 0, "Invalid mint supply");
        }

        super._beforeTokenTransfer(operator, from, to, ids, amounts, data);
    }

    // Add get functions to retrieve the supply and price of a specific ticket type
    function getSupply(uint8 ticketType) public view returns (uint256) {
        return mintSupply[TicketTypes(ticketType)];
    }

    function getPrice(uint8 ticketType) public view returns (uint256) {
        return mintPrice[TicketTypes(ticketType)];
    }

    // A getter function to return the number of copies minted for a given tokenId
    function getMinted(uint256 tokenId) public view returns (uint256) {
        return minted[tokenId];
    }
}
