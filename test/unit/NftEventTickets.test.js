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
                      ethers.utils.parseEther("0.1"),
                      ethers.utils.parseEther("0.5"),
                      ethers.utils.parseEther("1"),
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
                  const expectedSupply = [800, 200, 50]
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

          describe("mint", () => {
              //check the mint price is sent correctly
              it("Check the mint price is sent with the tx or revert", async () => {
                  await expect(
                      nftEventTickets.mint(deployer.address, 0, 10, "0x00")
                  ).to.revertedWith("Invalid mint price")
              })

              //check if the remaining token supply is less than or equal amount to mint
              it("check if the remaining token supply is less than or equal amount to mint", async () => {
                  const price = ethers.utils.parseEther("1") * 100
                  await expect(
                      nftEventTickets.mint(deployer.address, 2, 100, "0x00", {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("Amount to mint is greater than available supply")
              })

              // Check if the Price is correctly sent
              it("Check if the Price is correctly sent", async () => {
                  const price = ethers.utils.parseEther("0.1") * 10
                  await expect(
                      nftEventTickets.mint(deployer.address, 0, 11, "0x00", {
                          value: price.toString(),
                      })
                  ).to.be.revertedWith("Invalid mint price")
              })

              // Update the total number of copies minted for the tokenId
              it("Update the total number of copies minted for the tokenId", async () => {
                  const price = ethers.utils.parseEther("0.1") * 10
                  const tx = await nftEventTickets.mint(deployer.address, 0, 10, "0x00", {
                      value: price.toString(),
                  })
                  await tx.wait(1)
                  const minted = await nftEventTickets.getMinted(0)
                  assert.equal(minted, 10, "Minted amount has not been updated")
              })
          })
      })
