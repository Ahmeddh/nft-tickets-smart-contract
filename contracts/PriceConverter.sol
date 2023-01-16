// SPDX-License-Identifier: MIT
pragma solidity ^0.8.7;

import "@chainlink/contracts/src/v0.8/interfaces/AggregatorV3Interface.sol";

library PriceConverter {

   
    /**
     * Returns the latest price
     */
    function getPrice() internal view returns (uint256) {
    AggregatorV3Interface priceFeed=AggregatorV3Interface(0xD4a33860578De61DBAbDc8BFdb98FD742fA7028e);
        
        (
            ,
            /*uint80 roundID*/ int price /*uint startedAt*/ /*uint timeStamp*/ /*uint80 answeredInRound*/,
            ,
            ,

        ) = priceFeed.latestRoundData();
        return uint256(price);
    }
    function getConversionRate(uint256 ethAmount)
    internal
    view
    returns (uint256)
  {
    uint256 ethPrice = getPrice();
    return (ethPrice * ethAmount) / 1e18;
  }
}
