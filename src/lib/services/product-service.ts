import {
  extractAvailableColorsFromProducts,
  filterProducts,
  hasActiveAdultAudience,
  sortProducts,
} from "@/lib/domain/catalog";
import type {
  BannerDTO,
  CatalogFilterParams,
  CategoryDTO,
  ColorOption,
  ProductDTO,
  StoreConfigDTO,
} from "@/lib/domain/types";
import {
  expireStaleOrders,
  type ExpireStaleOrdersOptions,
  type ExpireStaleOrdersResult,
} from "@/lib/orders/expire";
import {
  catalogRepository,
  type CatalogRepository,
} from "@/lib/repositories/catalog-repository";

export interface HomepageData {
  heroBanner: BannerDTO | null;
  categories: CategoryDTO[];
  newArrivals: ProductDTO[];
  bestSellers: ProductDTO[];
  showAdultTab: boolean;
  storeConfig: StoreConfigDTO;
}

export interface CatalogPageData {
  products: ProductDTO[];
  categories: CategoryDTO[];
  availableColors: ColorOption[];
  showAdultTab: boolean;
  totalCount: number;
}

export interface ProductDetailData {
  product: ProductDTO;
  relatedProducts: ProductDTO[];
  storeConfig: StoreConfigDTO;
}

export interface ProductServiceOptions {
  expireStaleOrders?: (
    options?: ExpireStaleOrdersOptions
  ) => Promise<ExpireStaleOrdersResult>;
}

export function createProductService(
  repo: CatalogRepository = catalogRepository,
  options: ProductServiceOptions = {}
) {
  return {
    async getLayoutStoreData(): Promise<{
      storeConfig: StoreConfigDTO;
      categories: CategoryDTO[];
    }> {
      const [storeConfig, categories] = await Promise.all([
        repo.getStoreConfig(),
        repo.getCategories(),
      ]);
      return { storeConfig, categories };
    },

    async getHomepageData(): Promise<HomepageData> {
      const [banners, categories, products, storeConfig] = await Promise.all([
        repo.getBanners(),
        repo.getCategories(),
        repo.getActiveProducts(),
        repo.getStoreConfig(),
      ]);

      const showAdultTab = hasActiveAdultAudience(products);
      const newArrivals = sortProducts(
        products.filter((product) => product.isNewArrival),
        "newest"
      ).slice(0, 4);

      const bestSellers = sortProducts(
        products.filter((product) => product.isBestSeller),
        "bestseller"
      ).slice(0, 4);

      return {
        heroBanner: banners[0] ?? null,
        categories,
        newArrivals,
        bestSellers,
        showAdultTab,
        storeConfig,
      };
    },

    async getCatalogData(filters: CatalogFilterParams = {}): Promise<CatalogPageData> {
      const [categories, allProducts] = await Promise.all([
        repo.getCategories(),
        repo.getActiveProducts(),
      ]);

      const showAdultTab = hasActiveAdultAudience(allProducts);
      const availableColors = extractAvailableColorsFromProducts(allProducts);
      const filtered = filterProducts(allProducts, filters);
      const sorted = sortProducts(filtered, filters.sort ?? "newest");

      return {
        products: sorted,
        categories,
        availableColors,
        showAdultTab,
        totalCount: sorted.length,
      };
    },

    async getProductDetailData(slug: string): Promise<ProductDetailData | null> {
      const [initialProduct, allProducts, storeConfig] = await Promise.all([
        repo.getProductBySlug(slug),
        repo.getActiveProducts(),
        repo.getStoreConfig(),
      ]);

      if (!initialProduct) {
        return null;
      }

      let product = initialProduct;
      if (options.expireStaleOrders && initialProduct.variants.length > 0) {
        const expiryResult = await options.expireStaleOrders({
          variantIds: initialProduct.variants.map((variant) => variant.id),
        });
        if (expiryResult.expiredCount > 0) {
          const refreshed = await repo.getProductBySlug(slug);
          if (refreshed) {
            product = refreshed;
          }
        }
      }

      const relatedProducts = allProducts
        .filter((item) => item.id !== product.id)
        .sort((a, b) => {
          const aSameCategory = a.categoryId === product.categoryId ? 1 : 0;
          const bSameCategory = b.categoryId === product.categoryId ? 1 : 0;
          return bSameCategory - aSameCategory;
        })
        .slice(0, 4);

      return {
        product,
        relatedProducts,
        storeConfig,
      };
    },
  };
}

export const productService = createProductService(catalogRepository, {
  expireStaleOrders,
});
