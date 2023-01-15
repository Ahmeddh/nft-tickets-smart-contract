import { BigNumber } from "ethers"
import { developmentChains } from "../helper-hardhat-config"
import { verify } from "../utils/verify"
import { HardhatRuntimeEnvironment } from "hardhat/types"
import { DeployFunction } from "hardhat-deploy/types"

const deployNftEventTickets: DeployFunction = async (hre: HardhatRuntimeEnvironment) => {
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

    log("---------------------------------------------------------------------------------")

    if (!developmentChains.includes(network.name) && process.env.ETHERSCAN_API_KEY) {
        log("Verifying.....")
        await verify(nftEventTickets.address, [args])
        log("---------------------------------------------------------------------------------")
    }
}
export default deployNftEventTickets
deployNftEventTickets.tags = ["all", "tickets"]
