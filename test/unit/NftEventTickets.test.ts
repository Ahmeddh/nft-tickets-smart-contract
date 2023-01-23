import { BigNumber, providers } from "ethers"
import chaiAsPromised from "chai-as-promised"
import chai, { assert, expect } from "chai"
chai.use(chaiAsPromised)
import { network, deployments, ethers } from "hardhat"
import { developmentChains } from "../../helper-hardhat-config"
import fs from "fs"
import path from "path"
import { NftEventTickets } from "../../typechain-types"

!developmentChains.includes(network.name)
    ? describe.skip
    : describe("NftEventTickets.test Unit Tests", () => {
        let nftEventTickets: NftEventTickets, deployer: any
        beforeEach(async () => {
            const accounts = await ethers.getSigners()
            deployer = accounts[0]
            await deployments.fixture(["all"])
            nftEventTickets = await ethers.getContract("NftEventTickets", deployer)
        })

        describe("Constructor", () => {
            it("Set prices correctly", async () => {
                const expectedPrices: BigNumber[] = [
                    ethers.utils.parseEther("0.01"),
                    ethers.utils.parseEther("0.05"),
                    ethers.utils.parseEther("0.1"),
                ]
                for (let i = 0; i < expectedPrices.length; i++) {
                    const price: BigNumber = await nftEventTickets.getPrice(i)
                    assert.equal(
                        price.toString(),
                        expectedPrices[i].toString(),
                        "Prices are not as expected"
                    )
                }
            })

            it("Set supply correctly", async () => {
                const expectedSupply: number[] = [100, 50, 10]
                for (let i = 0; i < expectedSupply.length; i++) {
                    const supply: BigNumber = await nftEventTickets.getTotalSupply(i)
                    assert.equal(
                        supply.toString(),
                        expectedSupply[i].toString(),
                        "Supply are not as expected"
                    )
                }
            })
            it("Set TokenId Count correctly", async () => {
                const tokenIdCount: BigNumber = await nftEventTickets.getTokenIdCount()
                assert.equal(tokenIdCount.toString(), "3", "TokenId count is not set correctly")
            })
            it("Does not accept wrong parameters", async () => {
                const filePath = path.resolve(
                    __dirname,
                    "../../",
                    "constants/NFT_EVENT_TICKETS.json"
                )
                const file = fs.readFileSync(filePath, "utf8")
                const contractData = JSON.parse(file)
                const abi = contractData.abi
                const bytecode = contractData.bytecode
                const factory = new ethers.ContractFactory(abi, bytecode, deployer)
                const mintPrices: BigNumber[] = [
                    ethers.utils.parseEther("0.01"),
                    ethers.utils.parseEther("0.05"),
                    ethers.utils.parseEther("0.1"),
                ]
                const mintSupplies = [10, 50]
                const tokenUri: string =
                    "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/"

                //TODO: make sure it reverted for the right reason
                await expect(
                    factory.deploy(mintPrices, mintSupplies, tokenUri)
                ).to.be.reverted
            })

            it("Emit event when paramaters inititialized succesfully", async () => {
                const filePath = path.resolve(
                    __dirname,
                    "../../",
                    "constants/NFT_EVENT_TICKETS.json"
                )
                const file = fs.readFileSync(filePath, "utf8")
                const contractData = JSON.parse(file)
                const abi = contractData.abi
                const bytecode = contractData.bytecode
                const factory = new ethers.ContractFactory(abi, bytecode, deployer)
                const mintPrices: BigNumber[] = [
                    ethers.utils.parseEther("0.01"),
                    ethers.utils.parseEther("0.05"),
                    ethers.utils.parseEther("0.1"),
                ]
                const mintSupplies = [10, 20, 50]
                const tokenUri: string =
                    "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/"
                const contract = await factory.deploy(mintPrices, mintSupplies, tokenUri)
                const tx = contract.deployTransaction
                await expect(tx).to.emit(contract, "EventCreated")
            })
        })

        describe("uri function test", () => {
            it("Get the uri correctly", async () => {
                let uri: string
                const expectedUris: string[] = [
                    "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/0.json",
                    "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/1.json",
                    "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/2.json",
                ]
                for (let i: number = 0; i < expectedUris.length; i++) {
                    uri = await nftEventTickets.uri(i)
                    assert.equal(uri, expectedUris[i], `URI no ${i} is not valid`)
                }
            })
        })

        describe("mint function tests", () => {
            //check the mint price is sent correctly
            it("Check the mint price is sent with the tx or revert", async () => {
                await expect(nftEventTickets.mint(0, 10)).to.revertedWith(
                    "NftEventTickets__ValueIsNotSufficient"
                )
            })

            //check if the remaining token supply is less than or equal amount to mint
            it("check if the mint only accept correct supply amount", async () => {
                const price: BigNumber = ethers.utils.parseEther((0.1 * 20).toString())
                await expect(
                    nftEventTickets.mint(2, 20, {
                        value: price.toString(),
                    })
                ).to.be.revertedWith("NftEventTickets__InvalidMintSupply")
            })

            // Check if the Price is correctly sent
            it("Check if the Price is correctly sent", async () => {
                const price: BigNumber = ethers.utils.parseEther((0.01 * 10).toString())
                await expect(
                    nftEventTickets.mint(0, 11, {
                        value: price.toString(),
                    })
                ).to.be.revertedWith("NftEventTickets__ValueIsNotSufficient")
            })

            // Update the total number of copies minted for the tokenId
            it("Mint successfully and update the total number of copies minted for the tokenId", async () => {
                const price: BigNumber = ethers.utils.parseEther((0.01 * 10).toString())
                const tx = await nftEventTickets.mint(0, 10, {
                    value: price.toString(),
                })
                await tx.wait(1)
                const minted: BigNumber = await nftEventTickets.totalSupply(0)
                assert.equal(minted.toString(), "10", "Minted amount has not been updated")
            })

            // It reject wrong TokenId
            it("Reverts if wrong tokenId is passed", async () => {
                const price: BigNumber = ethers.utils.parseEther((0.01 * 10).toString())
                await expect(
                    nftEventTickets.mint(5, 10, {
                        value: price.toString(),
                    })
                ).to.be.revertedWith("NftEventTickets__InvalidMintSupply")
            })
        })

        describe("mintBatch function tests", () => {
            // Check the mint price is sent correctly
            it("Check the mint price is sent correctly", async () => {
                const ticketTypeIds: number[] = [0, 2]
                const amounts: number[] = [5, 1]
                await expect(
                    nftEventTickets.mintBatch(ticketTypeIds, amounts)
                ).to.be.revertedWith("NftEventTickets__ValueIsNotSufficient")
            })

            //Check if wrong arguments are passed to mintBatch
            it("Revert if wrong arguments are passed", async () => {
                //TODO: Allow mintbatch to mint some of the tokenIds not all like in this test, currently returns an error
                const ticketTypeIds: number[] = [1, 2]
                const amounts: number[] = [1, 2, 2]
                const price: BigNumber = ethers.utils.parseEther(
                    (0.01 + 0.05 * 2 + 0.1 * 2).toString()
                )
                await expect(
                    nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                        value: price.toString(),
                    })
                ).to.be.revertedWith("NftEventTickets__InvalidMintArguments")
            })

            // Check if the remaining token supply is less than or equal amount to mint
            it("Check if the remaining token supply is less than or equal amount to mint", async () => {
                const ticketTypeIds: number[] = [0, 2]
                const amounts: number[] = [1, 11]
                const price: BigNumber = ethers.utils.parseEther((0.01 + 0.1 * 11).toString())
                await expect(
                    nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                        value: price.toString(),
                    })
                ).to.be.revertedWith("NftEventTickets__InvalidMintSupply")
            })

            it("Check if it accept a mint price less than the cost", async () => {
                const ticketTypeIds: number[] = [0, 2]
                const amounts: number[] = [1, 10]
                const price: BigNumber = ethers.utils.parseEther((0.01 + 0.1 * 9).toString())
                await expect(
                    nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                        value: price.toString(),
                    })
                ).to.be.revertedWith("NftEventTickets__ValueIsNotSufficient")
            })

            it("Check if wrong tokenId is not allowed", async () => {
                //TODO: Allow mintbatch to mint some of the tokenIds not all like in this test, currently returns an error
                const ticketTypeIds: number[] = [3, 1, 2]
                const amounts: number[] = [1, 2, 2]
                const price: BigNumber = ethers.utils.parseEther(
                    (0.01 + 0.05 * 2 + 0.1 * 2).toString()
                )
                await expect(
                    nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                        value: price.toString(),
                    })
                ).to.be.revertedWith("NftEventTickets__InvalidMintSupply")
            })

            it("Check if it mint successfully and update the minted mapping", async () => {
                //TODO: Allow mintbatch to mint some of the tokenIds not all like in this test, currently returns an error
                const ticketTypeIds: number[] = [0, 1, 2]
                const amounts: number[] = [1, 2, 2]
                const price: BigNumber = ethers.utils.parseEther(
                    (0.01 + 0.05 * 2 + 0.1 * 2).toString()
                )
                const tx = await nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                    value: price.toString(),
                })
                await tx.wait(1)
                const MintedFromFirst: BigNumber = await nftEventTickets.totalSupply(0)
                const MintedFromSecond: BigNumber = await nftEventTickets.totalSupply(2)
                assert.equal(
                    MintedFromFirst.toString(),
                    "1",
                    "1st token Minted counter was not updated successfully"
                )
                assert.equal(
                    MintedFromSecond.toString(),
                    "2",
                    "2nd token Minted counter was not updated successfully"
                )
            })
        })

        describe("Withdraw function tests", () => {
            //revert if contract has no balance
            it("Revert if contract has no balance", async () => {
                await expect(nftEventTickets.withdraw()).to.be.revertedWith("NftEventTickets__ContractHasNoBalance")

            })

            //revert if the sender is not the owner
            it("Revert if the sender is not the owner", async () => {
                let nftEventTicketsNotOwner: NftEventTickets, user: any
                const accounts = await ethers.getSigners()
                user = accounts[1]
                nftEventTicketsNotOwner = await ethers.getContract("NftEventTickets", user)
                //mint some tokens
                const ticketTypeIds: number[] = [0, 1, 2]
                const amounts: number[] = [1, 2, 2]
                const price: BigNumber = ethers.utils.parseEther(
                    (0.01 + 0.05 * 2 + 0.1 * 2).toString()
                )
                const tx = await nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                    value: price.toString(),
                })
                await tx.wait(1)
                await expect(nftEventTicketsNotOwner.withdraw()).to.be.revertedWith("Ownable: caller is not the owner")

            })

            it("Withdraw the correct amount from contract", async () => {
                //mint some tokens
                const ticketTypeIds: number[] = [0, 1, 2]
                const amounts: number[] = [1, 2, 2]
                const price: BigNumber = ethers.utils.parseEther(
                    (0.01 + 0.05 * 2 + 0.1 * 2).toString()
                )
                const tx = await nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                    value: price.toString(),
                })
                await tx.wait(1)
                const balanceBeforeWithdraw = await deployer.getBalance()
                const withdrawTx = await nftEventTickets.withdraw()
                /*const withdrawTxReceipt =*/ await withdrawTx.wait(1)
                const balanceAfterWithdraw = await deployer.getBalance()
                const contractBalanceAfterWithdraw = await ethers.provider.getBalance(nftEventTickets.address)
                // Hard to get the exact amount because of gas usage difference 
                // const gasPrice = await deployer.provider.getGasPrice()
                // const totalGasCost = withdrawTxReceipt.gasUsed.mul(gasPrice)
                // const actualGasPrice = totalGasCost.div(withdrawTxReceipt.gasUsed)
                assert.equal(contractBalanceAfterWithdraw.toString(), "0", "Contract balance wasnt withdrawn")
                assert(balanceAfterWithdraw.toString() > balanceBeforeWithdraw.toString(), "Withdraw amount is invalid")
            })
        })
    })
