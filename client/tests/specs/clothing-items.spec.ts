import { randomUUID } from "node:crypto"
import { type APIRequestContext, expect, test } from "@playwright/test"
import {
  createSeedRequest,
  seedClothingItem,
  seedClothingLocation,
  seedClothingType,
  seedMember,
} from "../api/seeding"
import { ClothingItemDetailPage } from "../pages/ClothingItemDetailPage"
import { ClothingItemsPage } from "../pages/ClothingItemsPage"
import { MemberDetailPage } from "../pages/MemberDetailPage"

test.use({ storageState: "playwright/.auth/kleiderwart.json" })

test.describe("Clothing Items", () => {
  let api: APIRequestContext
  let typeId: number
  let typeName: string

  test.beforeAll(async () => {
    typeName = `Test-Typ-Items-${randomUUID().slice(0, 8)}`
    api = await createSeedRequest()
    typeId = (await seedClothingType(api, typeName)).id
  })

  test.afterAll(async () => {
    await api.dispose()
  })

  test("creates a new item and shows it in the list", async ({ page }) => {
    const barcode = `BC-${randomUUID().slice(0, 8)}`
    const manufacturerBarcode = `MB-${randomUUID().slice(0, 8)}`
    const itemsPage = new ClothingItemsPage(page)

    await itemsPage.gotoNew()
    await itemsPage.selectType(typeName)
    await itemsPage.fillSize("L")
    await itemsPage.fillBarcode(barcode)
    await itemsPage.fillManufacturerBarcode(manufacturerBarcode)
    await itemsPage.submitForm()

    await expect(page).toHaveURL(/\/clothing-management\/items$/)
    const row = itemsPage.itemRow(barcode)
    await expect(row).toBeVisible()
    await expect(row).toContainText(manufacturerBarcode)
  })

  test("shows German error when creating an item with a duplicate barcode", async ({
    page,
  }) => {
    const barcode = `BC-DUP-${randomUUID().slice(0, 8)}`
    const itemsPage = new ClothingItemsPage(page)

    await itemsPage.gotoNew()
    await itemsPage.selectType(typeName)
    await itemsPage.fillSize("L")
    await itemsPage.fillBarcode(barcode)
    await itemsPage.submitForm()
    await expect(page).toHaveURL(/\/clothing-management\/items$/)

    await itemsPage.gotoNew()
    await itemsPage.selectType(typeName)
    await itemsPage.fillSize("M")
    await itemsPage.fillBarcode(barcode)
    await itemsPage.submitForm()

    await expect(page).toHaveURL(/\/clothing-management\/items\/new$/)
    await expect(itemsPage.formErrorAlert()).toHaveText(
      `Der Barcode '${barcode}' ist bereits in Verwendung.`,
    )
  })

  test("edits an existing item", async ({ page }) => {
    const barcode = `BC-${randomUUID().slice(0, 8)}`
    const itemsPage = new ClothingItemsPage(page)

    await itemsPage.gotoNew()
    await itemsPage.selectType(typeName)
    await itemsPage.fillSize("M")
    await itemsPage.fillBarcode(barcode)
    await itemsPage.submitForm()
    await expect(page).toHaveURL(/\/clothing-management\/items$/)

    const row = itemsPage.itemRow(barcode)
    const idCell = row.getByRole("cell").first()
    const id = await idCell.textContent()

    if (!id) throw new Error("Expected the item ID cell to contain text")
    await itemsPage.clickEditForItem(id.trim())
    await itemsPage.fillSize("XL")
    await itemsPage.submitForm()

    await expect(page).toHaveURL(/\/clothing-management\/items$/)
    await expect(itemsPage.itemRow(barcode)).toBeVisible()
  })

  test("opens an item from the list and shows its history", async ({
    page,
    request,
  }) => {
    const suffix = randomUUID().slice(0, 8)
    const locationName = `Pool-${suffix}`
    const barcode = `BC-History-${suffix}`
    const itemsPage = new ClothingItemsPage(page)
    const detailPage = new ClothingItemDetailPage(page)

    const location = await seedClothingLocation(request, {
      name: locationName,
      type: "POOL",
    })
    const item = await seedClothingItem(request, {
      typeId,
      size: "52",
      barcode,
      locationId: location.id,
    })

    await itemsPage.goto()
    await itemsPage.itemLink(barcode, typeName).click()

    await expect(page).toHaveURL(
      new RegExp(`/clothing-management/items/${item.id}$`),
    )
    await expect(detailPage.heading(`${typeName} · 52`)).toBeVisible()
    await expect(detailPage.detailsSection()).toContainText(barcode)
    await expect(detailPage.historyRow("Erstzuordnung")).toContainText(
      locationName,
    )
    await expect(detailPage.origin()).toContainText("Erfasst am")
  })

  test("shows the holder of an item and links to the member detail page", async ({
    page,
    request,
  }) => {
    const suffix = randomUUID().slice(0, 8)
    const memberName = `Mitglied-${suffix}`
    const locationName = `Spind-${suffix}`
    const barcode = `BC-Holder-${suffix}`
    const itemsPage = new ClothingItemsPage(page)

    const member = await seedMember(request, memberName)
    const location = await seedClothingLocation(request, {
      name: locationName,
      type: "PERSONAL",
      memberId: member.id,
    })
    await seedClothingItem(request, {
      typeId,
      size: "L",
      barcode,
      locationId: location.id,
    })

    await itemsPage.goto()
    await expect(itemsPage.holderLink(barcode, memberName)).toBeVisible()

    await itemsPage.holderLink(barcode, memberName).click()
    await expect(page).toHaveURL(/\/members\/\d+$/)
    await expect(new MemberDetailPage(page).heading(memberName)).toBeVisible()
  })

  test("links the Standort of an item to the Standort detail page", async ({
    page,
    request,
  }) => {
    const suffix = randomUUID().slice(0, 8)
    const locationName = `Spind-${suffix}`
    const barcode = `BC-Location-${suffix}`
    const itemsPage = new ClothingItemsPage(page)

    const location = await seedClothingLocation(request, {
      name: locationName,
      type: "OTHER",
    })
    await seedClothingItem(request, {
      typeId,
      size: "L",
      barcode,
      locationId: location.id,
    })

    await itemsPage.goto()
    await expect(itemsPage.locationLink(barcode, locationName)).toBeVisible()

    await itemsPage.locationLink(barcode, locationName).click()
    await expect(page).toHaveURL(/\/clothing-management\/locations\/\d+$/)
    await expect(
      page.getByRole("heading", { name: locationName, level: 1 }),
    ).toBeVisible()
  })
})
