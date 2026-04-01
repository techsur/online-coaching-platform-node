export interface Material {
  id: string;
  tenantSlug: string;
  title: string;
  materialType: "pdf" | "video" | "attachment" | "note";
  courseName: string;
  visibility: "public" | "batch" | "paid";
  assetUrl: string;
  isDownloadable: boolean;
}

export type CreateMaterialInput = Omit<Material, "id">;
