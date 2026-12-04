import heroPhoto from './assets/hero.jpg'

export const githubProfileUrl = import.meta.env.VITE_GITHUB_URL?.trim()
export const githubLink = githubProfileUrl || 'https://github.com/search?q=Jonathan+Allen+Mina&type=users'
export const profileImageUrl = import.meta.env.VITE_PROFILE_IMAGE_URL?.trim() || heroPhoto
export const cvUrl = import.meta.env.VITE_CV_URL?.trim()
