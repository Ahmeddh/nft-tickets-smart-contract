const { assert, expect } = require("chai")
const { network, deployments, ethers } = require("hardhat")
const { developmentChains } = require("../../helper-hardhat-config")

!developmentChains.includes(network.name)
    ? describe.skip
    : describe("NftEventTickets.test Unit Tests", () => {
          let nftEventTickets, deployer
          beforeEach(async () => {
              //   console.log(ethers)
              const accounts = await ethers.getSigners()
              deployer = accounts[0]
              await deployments.fixture(["all"])
              nftEventTickets = await ethers.getContract("NftEventTickets", deployer)
          })

          describe("Constructor", () => {
              it("Set prices correctly", async () => {
                  const expectedPrices = [
                      ethers.utils.parseEther("0.01"),
                      ethers.utils.parseEther("0.05"),
                      ethers.utils.parseEther("0.1"),
                  ]
                  for (let i = 0; i < expectedPrices.length; i++) {
                      const price = await nftEventTickets.getPrice(i)
                      assert.equal(
                          price.toString(),
                          expectedPrices[i].toString(),
                          "Prices are not as expected"
                      )
                  }
              })

              it("Set supply correctly", async () => {
                  const expectedSupply = [100, 50, 10]
                  for (let i = 0; i < expectedSupply.length; i++) {
                      const supply = await nftEventTickets.getSupply(i)
                      assert.equal(
                          supply.toString(),
                          expectedSupply[i].toString(),
                          "Supply are not as expected"
                      )
                  }
              })

              it("Set name correctly", async () => {
                  const expectedNames = []
                  for (let i = 0; i < expectedNames.length; i++) {
                      const name = await nftEventTickets.getTicketName(i)
                      assert.equal(name, expectedNames[i], "Name is not as expected")
                  }
              })
          })

          describe("mint function tests", () => {
              //check the mint price is sent correctly
              it("Check the mint price is sent with the tx or revert", async () => {
                  await expect(
                      nftEventTickets.mint(deployer.address, 0, 10, "0x00")
                  ).to.revertedWith("NftEventTickets__ValueIsNotSufficient")
              })

              //check if the remaining token supply is less than or equal amount to mint
              it("check if the mint only accept correct supply amount", async () => {
                  const price = ethers.utils.parseEther((0.1 * 20).toString())
                  await expect(
                      nftEventTickets.mint(deployer.address, 2, 20, "0x00", {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("Invalid mint supply")
              })

              // Check if the Price is correctly sent
              it("Check if the Price is correctly sent", async () => {
                  const price = ethers.utils.parseEther((0.01 * 10).toString())
                  await expect(
                      nftEventTickets.mint(deployer.address, 0, 11, "0x00", {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("NftEventTickets__ValueIsNotSufficient")
              })

              // Update the total number of copies minted for the tokenId
              it("Mint successfully and update the total number of copies minted for the tokenId", async () => {
                  const price = ethers.utils.parseEther((0.01 * 10).toString())
                  const tx = await nftEventTickets.mint(deployer.address, 0, 10, "0x00", {
                      value: price.toString(),
                  })
                  await tx.wait(1)
                  const minted = await nftEventTickets.getMinted(0)
                  assert.equal(minted, 10, "Minted amount has not been updated")
              })
          })

          describe("mintBatch function tests", () => {
              // Check the mint price is sent correctly
              it("Check the mint price is sent correctly", async () => {
                  const ticketTypeIds = [0, 2]
                  const amounts = [5, 1]
                  await expect(
                      nftEventTickets.mintBatch(deployer.address, ticketTypeIds, amounts, "0x00")
                  ).to.be.revertedWith("NftEventTickets__ValueIsNotSufficient")
              })

              // Check if the remaining token supply is less than or equal amount to mint
              it("Check if the remaining token supply is less than or equal amount to mint", async () => {
                  const ticketTypeIds = [0, 2]
                  const amounts = [1, 11]
                  const price =
                      ethers.utils.parseEther("0.01") + ethers.utils.parseEther("0.1") * 11
                  await expect(
                      nftEventTickets.mintBatch(deployer.address, ticketTypeIds, amounts, "0x00", {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("Invalid mint supply")
              })

              it("Check if it accept a mint price less than the cost", async () => {
                  const ticketTypeIds = [0, 2]
                  const amounts = [1, 10]
                  const price = ethers.utils.parseEther((0.01 + 0.1 * 9).toString())
                  await expect(
                      nftEventTickets.mintBatch(deployer.address, ticketTypeIds, amounts, "0x00", {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("NftEventTickets__ValueIsNotSufficient")
              })

              it("Check if it mint successfully and update the minted mapping", async () => {
                  const ticketTypeIds = [0, 2]
                  const amounts = [1, 2]
                  const price = ethers.utils.parseEther((0.01 + 0.1 * 2).toString())
                  console.log(price.toString())
                  const tx = await nftEventTickets.mintBatch(
                      deployer.address,
                      ticketTypeIds,
                      amounts,
                      "0x00",
                      {
                          value: price.toString(),
                      }
                  )
                  await tx.wait(1)
                  const MintedFromFirst = await nftEventTickets.getMinted(0)
                  const MintedFromSecond = await nftEventTickets.getMinted(2)
                  assert.equal(
                      MintedFromFirst,
                      1,
                      "1st token Minted counter was not updated successfully"
                  )
                  assert.equal(
                      MintedFromSecond,
                      2,
                      "2nd token Minted counter was not updated successfully"
                  )
              })
          })

          describe("Get Ticket Name", () => {
              it("Get the ticket name right", async () => {
                  const ticketName = await nftEventTickets.getTicketName(0)
                  assert.equal(ticketName, "Standard", "Ticket name is not set correctly")
              })
          })
          describe("Get Ticket type", () => {
              it("Get the ticket type right", async () => {
                  const ticketType = await nftEventTickets.getTicketType(0)
                  assert.equal(ticketType.id, "0", "Ticket type is not set correctly")
                  assert.equal(
                      ticketType.price.toString(),
                      ethers.utils.parseEther("0.01").toString(),
                      "Ticket price is not set correctly"
                  )
                  assert.equal(ticketType.supply, 100, "Ticket supply is not set correctly")
              })
          })
      })
