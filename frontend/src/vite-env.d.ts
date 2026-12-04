/// <reference types="vite/client" />

interface ViteTypeOptions {
  strictImportMetaEnv: unknown
}

interface ImportMetaEnv {
  readonly VITE_GITHUB_URL?: string
  readonly VITE_LINKEDIN_URL?: string
  readonly VITE_FACEBOOK_URL?: string
  readonly VITE_PROFILE_IMAGE_URL?: string
  readonly VITE_CV_URL?: string
}
