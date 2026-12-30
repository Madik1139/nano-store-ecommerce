import type { ProductDTO, ProductVariantDTO } from "@/lib/domain/types";
import {
  adminCatalogRepository,
  type AdminCatalogRepository,
  type DeleteProductResult,
  type SizeChartTemplateDTO,
} from "@/lib/repositories/admin-catalog-repository";
import {
  adminContentRepository,
  type AdminCategoryDTO,
  type AdminContentRepository,
} from "@/lib/repositories/admin-content-repository";
import type {
  UpsertProductInput,
  UpsertSizeChartTemplateInput,
} from "@/lib/validations/admin";

export interface AdminProductsPageDTO {
  products: ProductDTO[];
  categories: AdminCategoryDTO[];
  sizeChartTemplates: SizeChartTemplateDTO[];
}

export interface AdminProductServiceDeps {
  catalogRepo: AdminCatalogRepository;
  contentRepo: Pick<AdminContentRepository, "listCategories">;
}

export function createAdminProductService(deps: AdminProductServiceDeps) {
  return {
    async getProductsPageData(): Promise<AdminProductsPageDTO> {
      const [products, categories, sizeChartTemplates] = await Promise.all([
        deps.catalogRepo.listProducts(),
        deps.contentRepo.listCategories(),
        deps.catalogRepo.listSizeChartTemplates(),
      ]);
      return { products, categories, sizeChartTemplates };
    },

    async getProductEditorData(productId?: string): Promise<{
      product: ProductDTO | null;
      categories: AdminCategoryDTO[];
      sizeChartTemplates: SizeChartTemplateDTO[];
    }> {
      const [product, categories, sizeChartTemplates] = await Promise.all([
        productId ? deps.catalogRepo.getProductById(productId) : Promise.resolve(null),
        deps.contentRepo.listCategories(),
        deps.catalogRepo.listSizeChartTemplates(),
      ]);
      return { product, categories, sizeChartTemplates };
    },

    async upsertProduct(input: UpsertProductInput): Promise<ProductDTO> {
      if (input.id) {
        return deps.catalogRepo.updateProduct(input.id, input);
      }
      return deps.catalogRepo.createProduct(input);
    },

    async setProductActive(id: string, isActive: boolean): Promise<ProductDTO> {
      return deps.catalogRepo.setProductActive(id, isActive);
    },

    async deleteProduct(id: string): Promise<DeleteProductResult> {
      return deps.catalogRepo.deleteOrDeactivateProduct(id);
    },

    async updateVariantStock(
      variantId: string,
      stock: number
    ): Promise<ProductVariantDTO> {
      return deps.catalogRepo.updateVariantStock(variantId, stock);
    },

    async upsertSizeChartTemplate(
      input: UpsertSizeChartTemplateInput
    ): Promise<SizeChartTemplateDTO> {
      return deps.catalogRepo.upsertSizeChartTemplate(input);
    },

    async deleteSizeChartTemplate(id: string): Promise<void> {
      return deps.catalogRepo.deleteSizeChartTemplate(id);
    },
  };
}

export const adminProductService = createAdminProductService({
  catalogRepo: adminCatalogRepository,
  contentRepo: adminContentRepository,
});
