import { queryPlatform } from "../app/postgres";
import type { TenantMobileBrandingRecord, UpdateTenantMobileBrandingInput } from "../domain/tenant";

interface TenantBrandingRow {
  slug: string;
  display_name: string;
  app_name: string | null;
  primary_label: string | null;
  secondary_label: string | null;
  tagline: string | null;
  logo_text: string | null;
  logo_url: string | null;
  logo_asset_path: string | null;
  logo_background_color: string | null;
  logo_foreground_color: string | null;
  support_email: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  terms_url: string | null;
  privacy_url: string | null;
  share_message: string | null;
  youtube_url: string | null;
  social_links_url: string | null;
  updated_at: string | Date;
}

interface TenantLookupRow {
  tenant_id: string;
  slug: string;
  display_name: string;
}

function splitDisplayName(displayName: string): { primaryLabel: string; secondaryLabel: string } {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { primaryLabel: "LEARN", secondaryLabel: "Academy" };
  }

  if (parts.length === 1) {
    return { primaryLabel: parts[0].toUpperCase(), secondaryLabel: "" };
  }

  return {
    primaryLabel: parts[0].toUpperCase(),
    secondaryLabel: parts.slice(1).join(" "),
  };
}

function resolveUpdatedField(
  inputValue: string | null | undefined,
  existingValue: string | null | undefined,
  fallbackValue: string,
): string {
  if (inputValue === null) {
    return fallbackValue;
  }

  if (inputValue !== undefined) {
    return inputValue;
  }

  if (existingValue !== undefined && existingValue !== null) {
    return existingValue;
  }

  return fallbackValue;
}

function resolveNullableField(
  inputValue: string | null | undefined,
  existingValue: string | null | undefined,
): string | null {
  if (inputValue !== undefined) {
    return inputValue;
  }

  return existingValue ?? null;
}

function mapBrandingRow(row: TenantBrandingRow): TenantMobileBrandingRecord {
  const derivedLabels = splitDisplayName(row.app_name ?? row.display_name);

  return {
    tenantSlug: row.slug,
    appName: row.app_name ?? row.display_name,
    primaryLabel: row.primary_label ?? derivedLabels.primaryLabel,
    secondaryLabel: row.secondary_label ?? derivedLabels.secondaryLabel,
    tagline: row.tagline ?? "",
    logoText: row.logo_text ?? derivedLabels.primaryLabel.substring(0, Math.min(2, derivedLabels.primaryLabel.length)),
    logoUrl: row.logo_url,
    logoAssetPath: row.logo_asset_path,
    logoBackgroundColor: row.logo_background_color ?? "#E3F2FD",
    logoForegroundColor: row.logo_foreground_color ?? "#1565C0",
    supportEmail: row.support_email,
    primaryColor: row.primary_color ?? "#2196F3",
    accentColor: row.secondary_color ?? "#F59E0B",
    termsUrl: row.terms_url,
    privacyUrl: row.privacy_url,
    shareMessage: row.share_message,
    youtubeUrl: row.youtube_url,
    socialLinksUrl: row.social_links_url,
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

async function findTenantForBranding(slug: string): Promise<TenantLookupRow | null> {
  const result = await queryPlatform<TenantLookupRow>(
    `select id as tenant_id, slug, display_name
     from platform.tenants
     where slug = $1
     limit 1`,
    [slug],
  );

  return result.rows[0] ?? null;
}

export async function findTenantMobileBranding(slug: string): Promise<TenantMobileBrandingRecord | null> {
  const result = await queryPlatform<TenantBrandingRow>(
    `select
        t.slug,
        t.display_name,
        b.app_name,
        b.primary_label,
        b.secondary_label,
        b.tagline,
        b.logo_text,
        b.logo_url,
        b.logo_asset_path,
        b.logo_background_color,
        b.logo_foreground_color,
        b.support_email,
        b.primary_color,
        b.secondary_color,
        b.terms_url,
        b.privacy_url,
        b.share_message,
        b.youtube_url,
        b.social_links_url,
        b.updated_at
      from platform.tenants t
      left join platform.tenant_branding b on b.tenant_id = t.id
      where t.slug = $1
      limit 1`,
    [slug],
  );

  const row = result.rows[0];
  return row ? mapBrandingRow(row) : null;
}

export async function upsertTenantMobileBranding(
  slug: string,
  input: UpdateTenantMobileBrandingInput,
): Promise<TenantMobileBrandingRecord | null> {
  const tenant = await findTenantForBranding(slug);
  if (!tenant) {
    return null;
  }

  const existing = await findTenantMobileBranding(slug);
  const derivedLabels = splitDisplayName(existing?.appName ?? tenant.display_name);
  const effectiveAppName = resolveUpdatedField(input.appName, existing?.appName, tenant.display_name);
  const effectiveLabels = splitDisplayName(effectiveAppName);

  await queryPlatform(
    `insert into platform.tenant_branding (
        tenant_id,
        app_name,
        logo_url,
        primary_color,
        secondary_color,
        support_email,
        primary_label,
        secondary_label,
        tagline,
        logo_text,
        logo_asset_path,
        logo_background_color,
        logo_foreground_color,
        share_message,
        youtube_url,
        social_links_url,
        terms_url,
        privacy_url,
        updated_at
      ) values (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, now()
      )
      on conflict (tenant_id) do update set
        app_name = excluded.app_name,
        logo_url = excluded.logo_url,
        primary_color = excluded.primary_color,
        secondary_color = excluded.secondary_color,
        support_email = excluded.support_email,
        primary_label = excluded.primary_label,
        secondary_label = excluded.secondary_label,
        tagline = excluded.tagline,
        logo_text = excluded.logo_text,
        logo_asset_path = excluded.logo_asset_path,
        logo_background_color = excluded.logo_background_color,
        logo_foreground_color = excluded.logo_foreground_color,
        share_message = excluded.share_message,
        youtube_url = excluded.youtube_url,
        social_links_url = excluded.social_links_url,
        terms_url = excluded.terms_url,
        privacy_url = excluded.privacy_url,
        updated_at = now()`,
    [
      tenant.tenant_id,
      effectiveAppName,
      resolveNullableField(input.logoUrl, existing?.logoUrl),
      resolveUpdatedField(input.primaryColor, existing?.primaryColor, "#2196F3"),
      resolveUpdatedField(input.accentColor, existing?.accentColor, "#F59E0B"),
      resolveNullableField(input.supportEmail, existing?.supportEmail),
      resolveUpdatedField(input.primaryLabel, existing?.primaryLabel, effectiveLabels.primaryLabel || derivedLabels.primaryLabel),
      resolveUpdatedField(input.secondaryLabel, existing?.secondaryLabel, effectiveLabels.secondaryLabel || derivedLabels.secondaryLabel),
      resolveUpdatedField(input.tagline, existing?.tagline, ""),
      resolveUpdatedField(input.logoText, existing?.logoText, effectiveLabels.primaryLabel.substring(0, Math.min(2, effectiveLabels.primaryLabel.length))),
      resolveNullableField(input.logoAssetPath, existing?.logoAssetPath),
      resolveUpdatedField(input.logoBackgroundColor, existing?.logoBackgroundColor, "#E3F2FD"),
      resolveUpdatedField(input.logoForegroundColor, existing?.logoForegroundColor, "#1565C0"),
      resolveNullableField(input.shareMessage, existing?.shareMessage),
      resolveNullableField(input.youtubeUrl, existing?.youtubeUrl),
      resolveNullableField(input.socialLinksUrl, existing?.socialLinksUrl),
      resolveNullableField(input.termsUrl, existing?.termsUrl),
      resolveNullableField(input.privacyUrl, existing?.privacyUrl),
    ],
  );

  return findTenantMobileBranding(slug);
}
