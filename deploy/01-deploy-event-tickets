const { network } = require("hardhat")
const { developmentChains } = require("../helper-hardhat-config")
const { verify } = require("../utils/verify")

module.exports = async ({ deployments, getNamedAccounts }) => {
    const { deploy, log } = deployments
    const { deployer } = await getNamedAccounts()

    const mintPrices = [
        ethers.utils.parseEther("0.01"),
        ethers.utils.parseEther("0.05"),
        ethers.utils.parseEther("0.1"),
    ]
    const mintSupplies = [100, 50, 10]

    arguments = [
        mintPrices,
        mintSupplies,
        "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/{id}.json",
    ]
    const nftEventTickets = await deploy("NftEventTickets", {
        from: deployer,
        log: true,
        args: arguments,
    })
    log("---------------------------------------------------------------------------------")

    if (!developmentChains.includes(network.name) && process.env.ETHERSCAN_API_KEY) {
        log("Verifying.....")
        await verify(nftEventTickets.address, [])
        log("---------------------------------------------------------------------------------")
    }
}

module.exports.tags = ["all", "tickets"]
