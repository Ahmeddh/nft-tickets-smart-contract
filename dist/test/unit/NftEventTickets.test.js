"use strict"
var __importDefault =
    (this && this.__importDefault) ||
    function (mod) {
        return mod && mod.__esModule ? mod : { default: mod }
    }
Object.defineProperty(exports, "__esModule", { value: true })
const chai_1 = require("chai")
const hardhat_1 = require("hardhat")
const helper_hardhat_config_1 = require("../../helper-hardhat-config")
const fs_1 = __importDefault(require("fs"))
const test_helpers_1 = require("@openzeppelin/test-helpers")
const path_1 = __importDefault(require("path"))
!helper_hardhat_config_1.developmentChains.includes(hardhat_1.network.name)
    ? describe.skip
    : describe("NftEventTickets.test Unit Tests", () => {
          let nftEventTickets, deployer
          beforeEach(async () => {
              const accounts = await hardhat_1.ethers.getSigners()
              deployer = accounts[0]
              await hardhat_1.deployments.fixture(["all"])
              nftEventTickets = await hardhat_1.ethers.getContract("NftEventTickets", deployer)
          })
          describe("Constructor", () => {
              it("Set prices correctly", async () => {
                  const expectedPrices = [
                      hardhat_1.ethers.utils.parseEther("0.01"),
                      hardhat_1.ethers.utils.parseEther("0.05"),
                      hardhat_1.ethers.utils.parseEther("0.1"),
                  ]
                  for (let i = 0; i < expectedPrices.length; i++) {
                      const price = await nftEventTickets.getPrice(i)
                      chai_1.assert.equal(
                          price.toString(),
                          expectedPrices[i].toString(),
                          "Prices are not as expected"
                      )
                  }
              })
              it("Set supply correctly", async () => {
                  const expectedSupply = [100, 50, 10]
                  for (let i = 0; i < expectedSupply.length; i++) {
                      const supply = await nftEventTickets.getTotalSupply(i)
                      chai_1.assert.equal(
                          supply.toString(),
                          expectedSupply[i].toString(),
                          "Supply are not as expected"
                      )
                  }
              })
              it("Set TokenId Count correctly", async () => {
                  const tokenIdCount = await nftEventTickets.getTokenIdCount()
                  chai_1.assert.equal(
                      tokenIdCount.toString(),
                      "3",
                      "TokenId count is not set correctly"
                  )
              })
              it("Does not accept wrong parameters", async () => {
                  const filePath = path_1.default.resolve(
                      __dirname,
                      "../../",
                      "constants/NFT_EVENT_TICKETS.json"
                  )
                  const file = fs_1.default.readFileSync(filePath, "utf8")
                  const contractData = JSON.parse(file)
                  const abi = contractData.abi
                  const bytecode = contractData.bytecode
                  const factory = new hardhat_1.ethers.ContractFactory(abi, bytecode, deployer)
                  const mintPrices = [
                      hardhat_1.ethers.utils.parseEther("0.01"),
                      hardhat_1.ethers.utils.parseEther("0.05"),
                      hardhat_1.ethers.utils.parseEther("0.1"),
                  ]
                  const mintSupplies = [10, 10]
                  const tokenUri =
                      "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/"
                  await (0, test_helpers_1.expectRevert)(
                      factory.deploy(mintPrices, mintSupplies, tokenUri),
                      "Invalid constructor arguments"
                  )
              })
          })
          describe("uri function test", () => {
              it("Get the uri correctly", async () => {
                  let uri
                  const expectedUris = [
                      "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/0.json",
                      "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/1.json",
                      "ipfs://bafybeihjjkwdrxxjnuwevlqtqmh3iegcadc32sio4wmo7bv2gbf34qs34a/2.json",
                  ]
                  for (let i = 0; i < expectedUris.length; i++) {
                      uri = await nftEventTickets.uri(i)
                      chai_1.assert.equal(uri, expectedUris[i], `URI no ${i} is not valid`)
                  }
              })
          })
          describe("mint function tests", () => {
              //check the mint price is sent correctly
              it("Check the mint price is sent with the tx or revert", async () => {
                  await (0, chai_1.expect)(nftEventTickets.mint(0, 10)).to.revertedWith(
                      "NftEventTickets__ValueIsNotSufficient"
                  )
              })
              //check if the remaining token supply is less than or equal amount to mint
              it("check if the mint only accept correct supply amount", async () => {
                  const price = hardhat_1.ethers.utils.parseEther((0.1 * 20).toString())
                  await (0, chai_1.expect)(
                      nftEventTickets.mint(2, 20, {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("NftEventTickets__InvalidMintSupply")
              })
              // Check if the Price is correctly sent
              it("Check if the Price is correctly sent", async () => {
                  const price = hardhat_1.ethers.utils.parseEther((0.01 * 10).toString())
                  await (0, chai_1.expect)(
                      nftEventTickets.mint(0, 11, {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("NftEventTickets__ValueIsNotSufficient")
              })
              // Update the total number of copies minted for the tokenId
              it("Mint successfully and update the total number of copies minted for the tokenId", async () => {
                  const price = hardhat_1.ethers.utils.parseEther((0.01 * 10).toString())
                  const tx = await nftEventTickets.mint(0, 10, {
                      value: price.toString(),
                  })
                  await tx.wait(1)
                  const minted = await nftEventTickets.totalSupply(0)
                  chai_1.assert.equal(minted.toString(), "10", "Minted amount has not been updated")
              })
              // It reject wrong TokenId
              it("Reverts if wrong tokenId is passed", async () => {
                  const price = hardhat_1.ethers.utils.parseEther((0.01 * 10).toString())
                  await (0, chai_1.expect)(
                      nftEventTickets.mint(5, 10, {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("NftEventTickets__TokenIdDontExist")
              })
          })
          describe("mintBatch function tests", () => {
              // Check the mint price is sent correctly
              it("Check the mint price is sent correctly", async () => {
                  const ticketTypeIds = [0, 2]
                  const amounts = [5, 1]
                  await (0, chai_1.expect)(
                      nftEventTickets.mintBatch(ticketTypeIds, amounts)
                  ).to.be.revertedWith("NftEventTickets__ValueIsNotSufficient")
              })
              //Check if wrong arguments are passed to mintBatch
              it("Revert if wrong arguments are passed", async () => {
                  //TODO: Allow mintbatch to mint some of the tokenIds not all like in this test, currently returns an error
                  const ticketTypeIds = [1, 2]
                  const amounts = [1, 2, 2]
                  const price = hardhat_1.ethers.utils.parseEther(
                      (0.01 + 0.05 * 2 + 0.1 * 2).toString()
                  )
                  await (0, chai_1.expect)(
                      nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("NftEventTickets__InvalidArguments")
              })
              // Check if the remaining token supply is less than or equal amount to mint
              it("Check if the remaining token supply is less than or equal amount to mint", async () => {
                  const ticketTypeIds = [0, 2]
                  const amounts = [1, 11]
                  const price = hardhat_1.ethers.utils.parseEther((0.01 + 0.1 * 11).toString())
                  await (0, chai_1.expect)(
                      nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("NftEventTickets__InvalidMintSupply")
              })
              it("Check if it accept a mint price less than the cost", async () => {
                  const ticketTypeIds = [0, 2]
                  const amounts = [1, 10]
                  const price = hardhat_1.ethers.utils.parseEther((0.01 + 0.1 * 9).toString())
                  await (0, chai_1.expect)(
                      nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("NftEventTickets__ValueIsNotSufficient")
              })
              it("Check if wrong tokenId is not allowed", async () => {
                  //TODO: Allow mintbatch to mint some of the tokenIds not all like in this test, currently returns an error
                  const ticketTypeIds = [3, 1, 2]
                  const amounts = [1, 2, 2]
                  const price = hardhat_1.ethers.utils.parseEther(
                      (0.01 + 0.05 * 2 + 0.1 * 2).toString()
                  )
                  await (0, chai_1.expect)(
                      nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("NftEventTickets__TokenIdDontExist")
              })
              it("Check if it mint successfully and update the minted mapping", async () => {
                  //TODO: Allow mintbatch to mint some of the tokenIds not all like in this test, currently returns an error
                  const ticketTypeIds = [0, 1, 2]
                  const amounts = [1, 2, 2]
                  const price = hardhat_1.ethers.utils.parseEther(
                      (0.01 + 0.05 * 2 + 0.1 * 2).toString()
                  )
                  const tx = await nftEventTickets.mintBatch(ticketTypeIds, amounts, {
                      value: price.toString(),
                  })
                  await tx.wait(1)
                  const MintedFromFirst = await nftEventTickets.totalSupply(0)
                  const MintedFromSecond = await nftEventTickets.totalSupply(2)
                  chai_1.assert.equal(
                      MintedFromFirst.toString(),
                      "1",
                      "1st token Minted counter was not updated successfully"
                  )
                  chai_1.assert.equal(
                      MintedFromSecond.toString(),
                      "2",
                      "2nd token Minted counter was not updated successfully"
                  )
              })
          })
      })
