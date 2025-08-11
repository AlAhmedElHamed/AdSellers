import '@mui/material/styles';

declare module '@mui/material/styles' {
  interface TypographyVariants {
    fontFamilyArabic: string;
  }

  interface TypographyVariantsOptions {
    fontFamilyArabic?: string;
  }
}