const { ethers, network } = require("hardhat")
const fs = require("fs")
const frontEndContractFile = "../nft-events-tickets-ui/constants/networkMapping.json"
const frontAbiLocation = "../nft-events-tickets-ui/constants/"

module.exports = async () => {
    if (process.env.UPDATE_FRONT_END) {
        console.log("Updating Front-end....")
        await updateContractAddresses()
        await updateAbi()
    }
}

const updateAbi = async () => {
    const nftEventTickets = await ethers.getContract("NftEventTickets")
    fs.writeFileSync(
        `${frontAbiLocation}NftEventTickets.json`,
        nftEventTickets.interface.format(ethers.utils.FormatTypes.json)
    )
}

const updateContractAddresses = async () => {
    const nftEventTickets = await ethers.getContract("NftEventTickets")
    const chainId = network.config.chainId.toString()
    const contractAddresses = JSON.parse(fs.readFileSync(frontEndContractFile, "utf-8"))

    if (chainId in contractAddresses) {
        if (!contractAddresses[chainId]["NftEventTickets"].includes(nftEventTickets.address)) {
            contractAddresses[chainId]["NftEventTickets"].push(nftEventTickets.address)
        }
    } else {
        contractAddresses[chainId] = { NftEventTickets: [nftEventTickets.address] }
    }
    fs.writeFileSync(frontEndContractFile, JSON.stringify(contractAddresses))
}

module.exports.tags = ["all", "frontend"]
