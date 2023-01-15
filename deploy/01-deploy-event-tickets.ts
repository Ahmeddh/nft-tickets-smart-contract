import { BigNumber } from "ethers"
// import { network, ethers } from "hardhat"
import { developmentChains } from "../helper-hardhat-config"
import { verify } from "../utils/verify"
import { NftEventTickets } from "../typechain-types";
import { HardhatRuntimeEnvironment } from "hardhat/types"

module.exports = async (hre: HardhatRuntimeEnvironment) => {
    // const { deploy, log } = deployments
    const { deployments, getNamedAccounts, network, ethers } = hre
    const { deployer } = await getNamedAccounts()
    const { deploy, log } = deployments


    const mintPrices: BigNumber[] = [
        ethers.utils.parseEther("0.01"),
        ethers.utils.parseEther("0.05"),
        ethers.utils.parseEther("0.1"),
    ]
    const mintSupplies: number[] = [100, 50, 10]

    const args: (BigNumber[] | number[] | string)[] = [
        mintPrices,
        mintSupplies,
        "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/{id}.json",
    ]

    const nftEventTickets = await deploy("NftEventTickets", {
        from: deployer,
        args: args,
        log: true
    })

    console.log("---------------------------------------------------------------------------------")

    if (!developmentChains.includes(network.name) && process.env.ETHERSCAN_API_KEY) {
        console.log("Verifying.....")
        await verify(nftEventTickets.address, [args])
        console.log("---------------------------------------------------------------------------------")
    }
}

module.exports.tags = ["all", "tickets"]
